import React, { useEffect, useState } from "react";
import { Outlet, Link } from 'react-router-dom';
import {
  Layout, theme, Button, Tooltip, Divider, Space, Typography, Badge,
  Row, Col
} from 'antd';
const { Header, Content, Sider, Footer } = Layout;
import {
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  SettingOutlined,
  CrownOutlined,
  BookOutlined
} from '@ant-design/icons';

import Sidebar from './Sidebar';
import GlobalSearch from './GlobalSearch.jsx';
import defaultStyles from './Default.module.scss';

import SettingsDrawer from 'src/shared/SettingsDrawer';
import useAppInitializer from 'src/shared/AppInitializer';
import { useRecoilValue, useRecoilState } from "recoil";
import { frameSelectionModalOpenAtom } from 'src/state/frame/frameSelectionModalOpenAtom';
import { framesAtom } from 'src/state/frame/framesAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';

const Default = () => {
  const appInit = useAppInitializer();
  const {
    token: { colorBgContainer },
  } = theme.useToken();
  const [collapsed, setCollapsed] = useState(false);
  const [isSettingsDrawerOpen, setIsSettingsDrawerOpen] = useState(false);
  const [frameSelectionModalOpen, setFrameSelectionModalOpen] = useRecoilState(frameSelectionModalOpenAtom);

  const frames = useRecoilValue(framesAtom);
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  return (
    <>
      <SettingsDrawer open={isSettingsDrawerOpen}
        closeDrawer={() => { setIsSettingsDrawerOpen(false) }}></SettingsDrawer>
      <Layout>
        <Sider
          width={240}
          trigger={null}
          collapsible
          collapsed={collapsed}
          collapsedWidth={0}
          style={{ background: colorBgContainer }}
          className={defaultStyles.sider}
        >
          <div style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden' }}>
            <div style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden' }}>
              <Sidebar />
            </div>
          </div>
          <Divider style={{ margin: '2px 0' }} />
          <Space direction="horizontal" style={{ width: '100%', justifyContent: 'center' }}>
            <Button type="link"
              href="/"
              target="_blank">v{import.meta.env.VITE_APP_VERSION}</Button>
          </Space>
        </Sider>
        <Layout>
          <Header
            style={{
              padding: 0,
              background: colorBgContainer,
              position: 'sticky', top: 0, zIndex: 2, width: '100%'
            }}>
            <Row>
              <Col style={{ marginRight: 'auto', marginLeft: '10px' }}>
                <Button type="text" shape="circle"
                  icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                  onClick={() => setCollapsed(!collapsed)} />
              </Col>
              <Col flex="1 1 auto" style={{ maxWidth: '600px' }}>
                <GlobalSearch />
              </Col>
              <Col style={{ marginLeft: 'auto', marginRight: 15 }}>
                <Button type="primary" shape="round" icon={<BookOutlined />}
                  onClick={() => setFrameSelectionModalOpen(true)}>
                  Change Source {(frames && selectedFrame) ?
                    '(' + selectedFrame + ')' : ''}
                  {/* frames.find(frame => frame.id == selectedFrame).frame_name */}
                </Button>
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
          <Content className={defaultStyles.content}>
            <Outlet />
          </Content>
        </Layout>
      </Layout>
    </>
  )
}

export default Default;