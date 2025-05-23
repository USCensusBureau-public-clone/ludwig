import React, { useEffect, useState, useRef } from 'react';
import { DockLayout, DividerBox } from 'rc-dock';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Editor, { useMonaco } from "@monaco-editor/react";

import { initialize_editor } from 'src/raiden/RaidenGrammer';
import custom_functions from 'src/raiden/custom_functions.json';
import standard_functions from 'src/raiden/standard_functions.json';

import { useRecoilValue, useRecoilState } from "recoil";
import { pageLoadingAtom } from 'src/state/app/pageLoadingAtom';
import { ruleAtom } from 'src/state/rule/ruleAtom';
import { sourceCodeAtom } from 'src/state/rule/sourceCodeAtom';
import { testDataAtom } from 'src/state/rule/testDataAtom';
import { testRuleResultAtom } from 'src/state/rule/testRuleResultAtom';
import UploadTestDataScreen from './UploadTestDataScreen';

import { themeAtom } from 'src/state/theme/themeAtom';

import darkDockStyles from "src/styles/rc-dock-dark.module.scss";
import lightDockStyles from "src/styles/rc-dock.module.scss";

import {
  Layout, theme, Space, Typography, Modal, notification, Dropdown,
  message, Spin, Switch, Tooltip, Input, Button, Popover,
  Select, Row, Col, List
} from 'antd';
import {
  HomeOutlined, SettingOutlined, LogoutOutlined, SaveOutlined, UploadOutlined
} from '@ant-design/icons';
const { Header, Content, Sider, Footer } = Layout;
const { TextArea } = Input;

import { Constants } from 'src/shared/Constants';
import SourceCodeEditor from './SourceCodeEditor';
import TestDataEditor from './TestDataEditor';
import OutputTab from './OutputTab';

import Requests from 'src/services/Requests';
import SettingsDrawer from 'src/shared/SettingsDrawer';

import useAppInitializer from 'src/shared/AppInitializer';

const RuleDetails = () => {
  const appInit = useAppInitializer();
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  const [pageLoading, setPageLoading] = useRecoilState(pageLoadingAtom);
  const [themePreset, setThemePreset] = useRecoilState(themeAtom);

  const [sourceCode, setSourceCode] = useRecoilState(sourceCodeAtom);
  const [rule, setRule] = useRecoilState(ruleAtom);

  const [testData, setTestData] = useRecoilState(testDataAtom);
  const [testRuleResult, setTestRuleResult] = useRecoilState(testRuleResultAtom);
  const [layout, setLayout] = useState(null);
  const params = useParams();
  let navigate = useNavigate();

  const [isSettingsDrawerOpen, setIsSettingsDrawerOpen] = useState(false);
  const [uploadTestDataScreenOpen, setUploadTestDataScreenOpen] = useState(false);
  const monacoRef = useRef(null);
  const [dummyEditorMounted, setDummyEditorMounted] = useState(false);
  const dummyEditorDidMount = (editor, monaco) => {
    if (monacoRef.current == null) {
      monacoRef.current = monaco;
    }
    setDummyEditorMounted(true);
  };


  const testRule = () => {
    const parsedTestData = JSON.parse(testData);
    if (parsedTestData && Array.isArray(parsedTestData) && parsedTestData.length > 0) {
      Requests.testRule({ ...rule, source_code: sourceCode }, parsedTestData).then(res => {
        setTestRuleResult(JSON.stringify(res.data, null, 2));
      })
    }
  };

  useEffect(() => {
    if (dummyEditorMounted) {
      setTestRuleResult('');
      setPageLoading(true);
      Requests.getRuleByID(params.id).then(ruleRes => {
        setSourceCode(ruleRes.data.source_code);
        setRule(ruleRes.data);
        setLayout(
          {
            dockbox: {
              mode: 'vertical',
              children: [
                {
                  size: 750,
                  mode: 'horizontal',
                  children: [
                    {
                      id: 'code',
                      size: 500,
                      tabs: [
                        {
                          id: 'source',
                          title: `rule${params.id}.raiden`,
                          content: <SourceCodeEditor />
                        }
                      ]
                    },
                    {
                      id: 'view',
                      size: 500,
                      tabs: [
                        {
                          id: 'testData',
                          title: 'test data',
                          content: <TestDataEditor />
                        }
                      ]
                    }
                  ]
                },
                {
                  size: 250,
                  tabs: [
                    {
                      id: 'output',
                      title: 'OUTPUT',
                      content: <OutputTab />
                    }
                  ]
                }
              ]
            }
          }
        )
        initialize_editor(
          monacoRef.current,
          Constants.RAIDEN_RULE_LANGUAGE,
          themePreset == 'dark' ? 'vs-dark' : 'vs',
          [],
          standard_functions.concat(custom_functions),
          []
        )
      }).finally(() => {
        setPageLoading(false);
      });

      Requests.getRuleTestData(params.id).then(res => {
        setTestData(JSON.stringify(res.data, null, 2));
      }).finally(() => {
        setPageLoading(false);
      });
    }
  }, [dummyEditorMounted]);

  return (
    <>
      <div style={{
        display: "none"
      }}>
        <Editor
          language={Constants.RAIDEN_RULE_LANGUAGE}
          theme={themePreset === 'dark' ? 'vs-dark' : 'vs'}
          onMount={dummyEditorDidMount}
          options={{
            minimap: {
              enabled: false,
            },
          }} />
      </div>
      <SettingsDrawer open={isSettingsDrawerOpen}
        closeDrawer={() => { setIsSettingsDrawerOpen(false) }}></SettingsDrawer>
      <UploadTestDataScreen
        open={uploadTestDataScreenOpen}
        onClose={() => {
          setUploadTestDataScreenOpen(false);
        }} />
      <Layout
        className={themePreset == 'dark' ? darkDockStyles.all : lightDockStyles.all}
        style={{
          display: "flex", alignItems: "stretch",
          width: "100%", height: "100%"
        }}
      >
        <Header
          style={{
            padding: 0,
            width: '100%',
            background: colorBgContainer,
            position: 'absolute',
            flexBasis: 'auto',
            flexShrink: 0
          }}
        >
          <Row>
            <Col style={{ marginRight: 'auto', marginLeft: '10px' }}>
              <Button type="text" shape="circle"
                icon={<HomeOutlined />}
                onClick={() => { navigate('/'); }} />
              <Button type="text"
                icon={<SaveOutlined />}
                onClick={() => {
                  Requests.updateRule(params.id, {
                    source_code: sourceCode
                  }).then(res => {
                    message.info(`Rule source code has been saved!`);
                  })
                }}>Save</Button>
              <Button type="text"
                icon={<UploadOutlined />}
                onClick={() => {
                  setUploadTestDataScreenOpen(true);
                }}
              >Upload Test Data</Button>
            </Col>
            <Col flex="1 1 auto" style={{ maxWidth: '600px' }}>
              <Button type="primary" onClick={testRule}>Run</Button>
            </Col>
            <Col style={{ marginLeft: 'auto', marginRight: 15 }}>
              <Tooltip title="Settings">
                <Button type="text" shape="circle" icon={<SettingOutlined />}
                  onClick={() => setIsSettingsDrawerOpen(true)} />
              </Tooltip>
              {/* <Divider type="vertical" /> */}
              <Tooltip title="Logout">
                <Link to="/logout">
                  <Button type="text" shape="circle" icon={<LogoutOutlined />} />
                </Link>
              </Tooltip>
            </Col>
          </Row>
        </Header>
        <Content
          style={{
            height: "calc(100% - 48px)",
            top: "48px",
            width: "100%",
            position: 'absolute',
            flexBasis: "auto",
            flexShrink: 0
          }}>
          {
            layout ?
              <DividerBox style={{ width: "100%", height: "100%", backgroundColor: colorBgContainer }}>
                <DividerBox style={{ width: '20%', minWidth: 100 }}>
                  <List
                    size="small"
                    dataSource={[`rule${params.id}.raiden`, 'input data']}
                    renderItem={(item) => <List.Item>{item}</List.Item>}
                  ></List>
                </DividerBox>
                <DockLayout defaultLayout={layout}
                  style={{ width: "80%" }} />
              </DividerBox> : null
          }
        </Content>
      </Layout>
    </>
  )
}

export default RuleDetails;