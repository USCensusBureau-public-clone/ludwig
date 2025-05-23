import { useState } from "react";
import Editor from "@monaco-editor/react";
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Space, Table, Input, Card, Button, Typography, Form, Col, Divider, Row, Collapse,
  Badge, message, Modal, Dropdown, Cascader, theme, Drawer, Select, Checkbox, Tooltip,
  Switch, Steps, Upload
} from 'antd';

const { Paragraph, Text } = Typography;
import {
  DeleteFilled, CloseOutlined, LoadingOutlined, PlusOutlined, CheckCircleTwoTone
} from '@ant-design/icons';
import ReactJson from 'react-json-view';
import { useRecoilValue, useRecoilState } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { themeAtom } from 'src/state/theme/themeAtom';
import Requests from 'src/services/Requests';

const UploadTestDataScreen = (props) => {
  const themePreset = useRecoilValue(themeAtom);
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [updateTestData, setUpdateTestData] = useState(true);
  const onVisibilityChange = () => {
    setLoading(false);
    setFileContent('');
    setFileType(null);
  };
  const uploadButton = (
    <button
      style={{
        border: 0,
        background: 'none',
      }}
      type="button"
    >
      <PlusOutlined />
      <div
        style={{
          marginTop: 8,
        }}
      >
        Upload
      </div>
    </button>
  );
  const [fileContent, setFileContent] = useState('');
  const [fileType, setFileType] = useState(null); //accept only json or csv for now
  const upload = () => {
    setLoading(true);
    if (updateTestData) {
      Requests.updateTestData(params.id, fileContent, fileType).then(res => {
        console.log(res);
      }).finally(() => {
        setLoading(false);
      })
    } else {
      Requests.uploadNewTestData(params.id, fileContent, fileType).then(res => {
        console.log(res);
      }).finally(() => {
        setLoading(false);
      })
    }
  };
  return (
    <Drawer
      afterOpenChange={onVisibilityChange}
      styles={{ wrapper: { height: '100vh' } }}
      title="Upload Test data"
      open={props.open}
      onClose={() => props.onClose(false)}
      placement="bottom"
      footer={
        [
          <Button key="cancel" onClick={() => props.onClose(false)} style={{ marginRight: 5 }}>Cancel</Button>,
          <Button key="ok" type="primary" loading={loading} onClick={upload}
            disabled={!fileContent || (fileType != 'csv' && fileType != 'json')}>Submit</Button>
        ]}
    >
      <Row align="middle" gutter={[8, 8]} style={{ marginBottom: 8 }}>
        <Col>Would you like to replace existing test data or append new record to test data?</Col>
        <Col flex='auto'>
          <Switch
            checkedChildren="Update"
            unCheckedChildren="Create or Replace"
            value={updateTestData}
            onChange={() => {
              setUpdateTestData(!updateTestData)
            }}
          />
        </Col>
      </Row>
      <Upload
        listType="picture-circle"
        maxCount={1}
        accept="text/csv, application/json"
        beforeUpload={(file) => {
          if (file.type == 'text/csv') {
            setFileType('csv');
          } else if (file.type == 'application/json') {
            setFileType('json');
          } else {
            setFileType(null);
          }

          const reader = new FileReader();
          reader.onload = e => {
            setFileContent(e.target.result);
          };
          reader.readAsText(file);

          console.log(file);
          // Prevent upload
          return false;
        }}
        // showUploadList={false}
        onRemove={(file) => {
          setFileContent('');
          setFileType(null);
        }}>
        {uploadButton}
      </Upload>
      <Card size="small" style={{ marginTop: 8 }}
        title={<>
          <span>File Content Preview </span>
          {(!fileContent || (fileType != 'csv' && fileType != 'json')) ?
            <Text type='danger'>**File has to be in csv or json format.</Text> :
            <>
              <CheckCircleTwoTone twoToneColor="#52c41a" />
              <Text type="success"> {fileType}</Text>
            </>
          }
        </>}>
        <Editor
          language="json"
          theme={themePreset === 'dark' ? 'vs-dark' : 'vs'}
          height="50vh"
          value={fileContent}
          options={{
            minimap: {
              enabled: false,
            }
            // readOnly: true
          }}
        />
      </Card>
    </Drawer>
  );
}

export default UploadTestDataScreen;