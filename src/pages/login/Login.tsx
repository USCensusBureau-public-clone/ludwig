import React, { useState, useEffect } from 'react';
import Requests from 'src/services/Requests';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Form, Input, Button, Space, Alert, Badge, Card, Select, Typography, Layout } from 'antd';
const { Header, Content, Sider, Footer } = Layout;
const { Text, Link } = Typography;
import { UserOutlined, LockOutlined, DatabaseOutlined } from '@ant-design/icons';
import loginStyles from './Login.module.scss';
import Cookies from 'js-cookie';
import { useRecoilValue, useRecoilState } from "recoil";
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';
import { selectedSourcesAtom } from 'src/state/frame/selectedSourcesAtom';

import ludwigLogo from 'src/assets/images/Ludwig.png';

const Login = () => {
  let [showAlert, setShowAlert] = useState(false);
  let [alertMsg, setAlertMsg] = useState('');
  let [alertVariant, setAlertVariant] = useState(undefined);
  let navigate = useNavigate();
  let [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(false);
  // const [user, setUser] = useRecoilState(userAtom);

  const [frames, setFrames] = useState(['No Frames Available. Check your API Connection']);
  const [selectedFrame, setSelectedFrame] = useRecoilState(selectedFrameAtom);
  const [selectedSources, setSelectedSources] = useRecoilState(selectedSourcesAtom);

  useEffect(() => {
    Requests.getFrameNames().then(res => {
      setFrames(res.data);
    });

    sessionStorage.removeItem('selectedFrame');
    sessionStorage.removeItem('selectedSources');
    setSelectedFrame(null);
    setSelectedSources([]);

    if (location.pathname === '/logout') {
      Requests.logout().then((response) => {
        //Successful logout
        setShowAlert(true);
        setAlertVariant('warning');
        setAlertMsg('You have been logged out');
      })
    } else if (searchParams.get('error')) {
      setShowAlert(true);
      setAlertVariant('error');
      setAlertMsg('UnauthorizedAccess');
    }
  }, []);

  const onLoginFormSubmit = e => {
    console.log(frames)
    setLoading(true);
    Requests.login(e.username, e.password, e.frame).then((response) => {
      if (response.login == 'success') {
        sessionStorage.setItem('selectedFrame', e.frame);
        navigate('/');
      } else {
        setShowAlert(true);
        setAlertVariant('error');
        setAlertMsg('Credential not authenticated');
      }
    }).finally(() => {
      setLoading(false);
    });
  }

  return (
    <Layout className={loginStyles.loginFormParent}>
      <Form onFinish={onLoginFormSubmit} style={{ width: '300px', marginTop: 70 }}>
        <div style={{ textAlign: 'center' }}>
          <Space direction="vertical" size="small" style={{ display: 'flex', marginBottom: 10 }}>
            <h1 style={{ marginBottom: 0 }}>
              <div>LUDWIG</div><Text type="secondary">v{import.meta.env.VITE_APP_VERSION}</Text>
            </h1>
            <img className="logo" alt="Mojo v0.0.1" title="Mojo" width="100" src={ludwigLogo} />
            {showAlert ?
              <Alert type={alertVariant} message={alertMsg} showIcon style={{ textAlign: 'left' }} />
              : null}
            <div>**Enter anything to login for now :)</div>
          </Space>
        </div>

        <Form.Item
          name="frame"
          rules={[
            {
              required: true,
              message: 'Please select a frame',
            },
          ]}>
          <Select size="large" placeholder="Frame"
            prefix={<DatabaseOutlined />}
            options={frames.map(f => ({
              value: f,
              key: f,
              label: f
            }))} />
        </Form.Item>

        <Form.Item
          name="username"
          rules={[
            {
              required: true,
              message: 'Please enter your Username!',
            },
          ]}>
          <Input size="large" prefix={<UserOutlined />} placeholder="Username"></Input>
        </Form.Item>

        <Form.Item
          name="password"
          rules={[
            {
              required: true,
              message: 'Please enter your Password!',
            },
          ]}
        >
          <Input.Password size="large" prefix={<LockOutlined />} placeholder="Password" />
        </Form.Item>

        <Form.Item>
          <Button size="large" type="primary" htmlType="submit" block loading={loading}>Login</Button>
        </Form.Item>
      </Form>
      {/* <Badge.Ribbon text="Disclaimer"> */}
      {/* </Badge.Ribbon> */}
    </Layout >
  )
}
export default Login;