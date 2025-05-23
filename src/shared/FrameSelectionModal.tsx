import React, { useEffect, useState } from "react";

import {
  Button, Steps, Radio, Space, theme, Tag, Alert,
  Modal, Divider, Form, TreeSelect, Cascader, Typography
} from 'antd';
const { Text, Link, Paragraph } = Typography;
import { DownOutlined } from '@ant-design/icons';

import { useRecoilValue, useRecoilState } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { frameSelectionModalOpenAtom } from 'src/state/frame/frameSelectionModalOpenAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';
import { selectedSourcesAtom } from 'src/state/frame/selectedSourcesAtom';

import Requests from 'src/services/Requests';

const FrameSelectionModal = () => {
  const [loading, setLoading] = useState(false);
  const frames = useRecoilValue(framesAtom);
  const [frameSelectionModalOpen, setFrameSelectionModalOpen] = useRecoilState(frameSelectionModalOpenAtom);
  const [selectedFrame, setSelectedFrame] = useRecoilState(selectedFrameAtom);
  const [selectedSources, setSelectedSources] = useRecoilState(selectedSourcesAtom);

  const [currentStep, setCurrentStep] = useState(0);
  const [localSelectedFrame, setLocalSelectedFrame] = useState(null);
  const [localSelectedSources, setLocalSelectedSources] = useState([]);
  const onModalVisibilityChange = () => {
    if (frameSelectionModalOpen) {
      if (selectedFrame !== null) {
        setLocalSelectedFrame(Number(selectedFrame));
      } else {
        setLocalSelectedFrame(null);
      }

      if (selectedSources && selectedSources.length > 0) {
        setLocalSelectedSources(selectedSources);
      } else {
        setLocalSelectedSources([]);
      }

      if (selectedFrame !== null && selectedSources && selectedSources.length > 0) {
        setCurrentStep(1);
      } else {
        setCurrentStep(0);
      }
    }
  }
  const handleCancel = () => {
    setFrameSelectionModalOpen(false);
  }
  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  }
  const nextStep = () => {
    setCurrentStep(currentStep + 1);
  }
  const onFrameChange = (e) => {
    if (localSelectedFrame !== e.target.value) {
      setLocalSelectedFrame(e.target.value);
      setLocalSelectedSources([]);
    }
  }
  const onSourceCheck = (value) => {
    setLocalSelectedSources(value);
  }
  const onSourcesChange = () => {
    const user = {};
    user.selectedSources = frames.find(frame => frame.id == localSelectedFrame).sources.filter(source =>source.id)
    setFrameSelectionModalOpen(false)
    // console.log(frames, localSelectedFrame, localSelectedSources);
    const selectFrameObj = frames.find(f => f.id == localSelectedFrame);
    let convertedFrameName = null;
    if (selectFrameObj.frame_name === 'demo_frame') {
      convertedFrameName = 'demo';
    } else if (selectFrameObj.frame_name === 'business_frame') {
      convertedFrameName = 'business';
    }
    if (convertedFrameName) {
      setLoading(true);
      Requests.setFrame(convertedFrameName).then(res => {
        sessionStorage.setItem('selectedFrame', localSelectedFrame);
        sessionStorage.setItem('selectedSources', JSON.stringify(localSelectedSources));
        setSelectedFrame(localSelectedFrame);
        setSelectedSources(localSelectedSources);
        setFrameSelectionModalOpen(false);
      }).finally(() => {
        setLoading(false);
      });
    }


    // const user = {};
    // user.selectedSources = frames.find(frame => frame.id == localSelectedFrame).sources.filter(source =>
    //   source.id   
    // )
  }
  const { token } = theme.useToken();
  const contentStyle = {
    // lineHeight: '260px',
    textAlign: 'center',
    color: token.colorTextTertiary,
    backgroundColor: token.colorFillAlter,
    borderRadius: token.borderRadiusLG,
    border: `1px dashed ${token.colorBorder}`,
    marginTop: 16,
    padding: `8px 8px`,
    overflowY: 'auto',
    maxHeight: '400px'
  };
  return (
    <Modal
      title="Frames"
      closable={false}
      open={frameSelectionModalOpen}
      footer={null}
      afterOpenChange={onModalVisibilityChange}>
      <Steps
        current={currentStep}
        items={[
          {
            title: 'Select Frame'
          },
          {
            title: 'Select Source'
          }
        ]}></Steps>
      {currentStep == 0 &&
        <div style={contentStyle}>
          {frames && <Radio.Group value={localSelectedFrame} buttonStyle="solid" onChange={onFrameChange}>
            <Space direction="vertical">
              {
                frames.map(frame =>
                  <Radio.Button style={{ width: 300 }} key={frame.id} value={frame.id} onClick={nextStep}>
                    {frame.frame_name} ({frame.frame_owner})
                    {/* <Tag style={{background: token.colorBgContainer}}>{frame.frame_owner}</Tag> */}
                  </Radio.Button>
                )
              }
            </Space>
          </Radio.Group>}
        </div>
      }
      {currentStep == 1 &&
        <div style={{ ...contentStyle, minHeight: '200px' }}>
          <TreeSelect
            multiple
            style={{
              width: '100%',
            }}
            placeholder="Please choose source parent and vintage year"
            treeCheckable={true}
            treeLine={true}
            switcherIcon={<DownOutlined />}
            treeData={(frames && localSelectedFrame) ? frames.find(frame => frame.id == localSelectedFrame).sources.map(source => {
              return {
                value: source.id,
                title: source.source_name,
                children: source.vintages ? source.vintages.map(vintage => ({
                  value: vintage.id,
                  title: vintage.vintage_name
                })) : []
              }
            }) : []}
            treeDefaultExpandedKeys={(frames && localSelectedFrame) ? frames.find(frame => frame.id == localSelectedFrame).sources.map(f => f.id) : []}
            value={localSelectedSources}
            onChange={onSourceCheck}
          />
        </div>
      }
      <Space style={{ marginTop: '8px' }}>
        <Button
          onClick={() => handleCancel()}>
          Cancel
        </Button>
        {currentStep == 1 &&
          <>
            <Button
              onClick={() => prevStep()}>
              Previous
            </Button>
            <Button type="primary"
              loading={loading}
              onClick={() => onSourcesChange()}
              disabled={localSelectedSources.length === 0}>
              Done
            </Button>
          </>
        }
      </Space>
    </Modal>
  )
}
export default FrameSelectionModal;