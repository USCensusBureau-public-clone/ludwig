import React, { useEffect, useState } from 'react';
import { Route, Routes, Outlet, Link } from 'react-router-dom';
import { Layout, Button, Col, Row, Menu, Space, Avatar, Image, theme, Switch } from 'antd';
import type { MenuProps } from 'antd';
const { Header, Content, Sider, Footer } = Layout;

import {
  PlusOutlined,
  HomeOutlined,
    FormOutlined,
  GroupOutlined,
    LinkOutlined,
  CodeOutlined,
  ApartmentOutlined,
  UserOutlined,
  RocketOutlined,
  BlockOutlined,
  FieldStringOutlined,
  BookOutlined
} from '@ant-design/icons';

import { useLocation } from 'react-router-dom';

import CreateOrEditRuleModal from 'src/pages/rules/rule-list/CreateOrEditRuleModal';

import sidebarStyles from './Sidebar.module.scss';
import coloredLudwigLogo from 'src/assets/images/Ludwig.png';

import Requests from 'src/services/Requests';

import { useRecoilValue, useRecoilState } from "recoil";
import { pageLoadingAtom } from 'src/state/app/pageLoadingAtom';
import { rulesAtom } from 'src/state/rule/rulesAtom';


const Sidebar = () => {
  const location = useLocation();
  const [pageLoading, setPageLoading] = useRecoilState(pageLoadingAtom);
  const [regularRules, setRegularRules] = useRecoilState(rulesAtom);

  const [defaultSelectedKeys, setDefaultSelectedKeys] = useState(['home']);
  const menuConfig = [
    {
      key: 'ruleGroup',
      label: 'Rules',
      type: 'group',
      children: [
        {
          key: 'home',
          label: <><FormOutlined /><span>Rules</span><Link to='/' /></>,
          path: '/'
        },
        {
          key: 'workloads',
          label: <><GroupOutlined /><span>Workloads</span><Link to='/workloads' /></>,
          path: '/workloads'
        }
      ]
    },
    {
      key: 'userGroup',
      label: 'Admin',
      type: 'group',
      children: [
        {
          key: 'staff',
          label: <><UserOutlined /><span>Staff</span><Link to='/staff' /></>,
          path: '/staff'
        },
        {
          key: 'source',
          label: <><BookOutlined /><span>Source/Vintage</span><Link to='/source' /></>,
          path: '/source'
        }
      ]
    },
      {
      key: 'recordLinkageGroup',
      label: 'recordLinkage',
      type: 'group',
      children: [
        {
          key: 'recordLinkageConfigurationBuilder',
          label: <><LinkOutlined /><span>Record Linkage</span><Link to='/record_linkage_configuration_builder' /></>,
          path: '/record_linkage_configuration_builder'
        },
        {
          key: 'frameLinkages',
          label: <><LinkOutlined /><span>Frame Linkages</span><Link to='/frame-linkages' /></>,
          path: '/frame-linkages'
        }
      ]
    }
  ];

  const [ruleModalOpen, setRuleModalOpen] = useState(false);

  useEffect(() => {
    menuConfig.every(i => {
      let found = false;
      if (i.children) {
        i.children.every(j => {
          if (j.path === location.pathname) {
            setDefaultSelectedKeys([j.key]);
            found = true;
            return false;
          }
          return true;
        })
      }

      if (found) {
        return false;
      }
      return true;
    })

  }, [location]);

  const {
    token: { colorBgContainer },
  } = theme.useToken();

  return (
    <>
      <CreateOrEditRuleModal rule={null} open={ruleModalOpen}
        onClose={(refreshData) => {
          if (refreshData) {
            setPageLoading(true);
            Requests.getRules().then(res => {
              console.log(res.data);
              setRegularRules(res.data);
            }).finally(() => {
              setPageLoading(false);
            });
          }
          setRuleModalOpen(false);
        }}
        action='create' />
      <Header style={{
        paddingLeft: '6px',
        background: colorBgContainer
      }}>
        <Space size="small">
          <Avatar src={<Image src={coloredLudwigLogo} />}></Avatar>
          <div style={{ lineHeight: 1 }}>
            <div>Guest</div>
            <div>Developer</div>
          </div>
        </Space>
        {/* <Button color="yellow" type="link" icon={<BulbOutlined />}></Button> */}
      </Header>
      <Row
        gutter={[0, 6]}
        className={sidebarStyles.paddingAround}>
        <Col span={24}>
          <Button type="primary" block icon={<PlusOutlined />}
            onClick={() => setRuleModalOpen(true)}>
            Create
          </Button>
        </Col>
        <Col span={24}>
          <Menu
            mode="inline"
            selectedKeys={defaultSelectedKeys}
            className={sidebarStyles.navigationMenu}
            items={menuConfig}
          >
          </Menu>
        </Col>
      </Row>
    </>
  )
}

export default Sidebar;