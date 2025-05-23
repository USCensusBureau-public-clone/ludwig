import React from "react";
import { Drawer, Segmented, Avatar, Typography, Divider, theme } from 'antd';
const { Title } = Typography;

import { useRecoilValue, useRecoilState } from "recoil";
import { themeAtom } from 'src/state/theme/themeAtom';
import { useMonaco } from '@monaco-editor/react';

import {
  CompressOutlined, BgColorsOutlined,
  BulbFilled, DeploymentUnitOutlined
} from '@ant-design/icons';

const SettingsDrawer = (props) => {
  const [themePreset, setThemePreset] = useRecoilState(themeAtom);
  const monacoInstance = useMonaco();

  const {
    token: { colorPrimary },
  } = theme.useToken();
  return (
    <>
      <Drawer
        title={<Title level={3}>Settings Drawer</Title>}
        open={props.open}
        onClose={props.closeDrawer}>
        <Title level={4}>Theme</Title>
        <Segmented
          value={themePreset}
          onChange={(value) => {
            setThemePreset(value);
            localStorage.setItem('themePreset', value);
            if (value === 'dark') {
              monacoInstance.editor.setTheme('vs-dark');
            } else {
              monacoInstance.editor.setTheme('vs');
            }
          }}
          options={[
            {
              label: (
                <div
                  style={{
                    padding: 4,
                  }}>
                  <Avatar
                    icon={<DeploymentUnitOutlined />}
                    style={themePreset == 'default' ? {
                      backgroundColor: colorPrimary
                    } : {}}
                  />
                  <div>Default</div>
                </div>
              ),
              value: 'default'
            },
            {
              label: (
                <div
                  style={{
                    padding: 4,
                  }}>
                  <Avatar
                    icon={<BulbFilled />}
                    style={themePreset == 'dark' ? {
                      backgroundColor: colorPrimary
                    } : {}}
                  />
                  <div>Dark</div>
                </div>
              ),
              value: 'dark'
            },
            {
              label: (
                <div
                  style={{
                    padding: 4,
                  }}>
                  <Avatar
                    icon={<CompressOutlined />}
                    style={themePreset == 'compact' ? {
                      backgroundColor: colorPrimary
                    } : {}}
                  />
                  <div>Compact</div>
                </div>
              ),
              value: 'compact'
            }
          ]}
        />
        <Divider />
      </Drawer>
    </>
  )
}

export default SettingsDrawer;