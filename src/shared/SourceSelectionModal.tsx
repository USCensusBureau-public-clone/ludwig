import React, { useEffect, useState } from "react";

import {
  Button, Steps, Radio, Space, theme, Tag, Alert, Tooltip,
  Modal, Divider, Form, TreeSelect, Cascader, Typography
} from 'antd';
const { Text, Link, Paragraph } = Typography;
import { DownOutlined } from '@ant-design/icons';

import { useRecoilValue, useRecoilState } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { frameSelectionModalOpenAtom } from 'src/state/frame/frameSelectionModalOpenAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';
import { selectedSourcesAtom } from 'src/state/frame/selectedSourcesAtom';

const SourceSelectionModal = () => {
  const frames = useRecoilValue(framesAtom);
  const [frameSelectionModalOpen, setFrameSelectionModalOpen] = useRecoilState(frameSelectionModalOpenAtom);
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  const [selectedSources, setSelectedSources] = useRecoilState(selectedSourcesAtom);

  const [currentStep, setCurrentStep] = useState(0);
  const [localSelectedSources, setLocalSelectedSources] = useState([]);
  const onModalVisibilityChange = () => {
    if (frameSelectionModalOpen) {
      if (selectedSources && selectedSources.length > 0) {
        setLocalSelectedSources(selectedSources);
      } else {
        setLocalSelectedSources([]);
      }

      setCurrentStep(1);
    }
  }
  const handleCancel = () => {
    setFrameSelectionModalOpen(false);
  }
  const prevStep = () => {
    setCurrentStep(currentStep - 1);
  }
  const onSourceCheck = (value) => {
    setLocalSelectedSources(value);
  }
  const onSourcesChange = () => {
    sessionStorage.setItem('selectedSources', JSON.stringify(localSelectedSources));
    setSelectedSources(localSelectedSources);
    setFrameSelectionModalOpen(false);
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
            title: <>
              <Tooltip title='To change frame, please log out first, pick another frame, and log back in.'>Select Frame</Tooltip>
            </>,
            disabled: true
          },
          {
            title: 'Select Source'
          }
        ]}></Steps>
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
            treeData={(frames && selectedFrame) ? frames.find(frame => frame.frame_name.includes(selectedFrame)).sources
              .filter(source => source.vintages && source.vintages.length > 0)
              .map(source => {
                return {
                  value: source.id,
                  title: source.source_name,
                  children: source.vintages ? source.vintages.map(vintage => ({
                    value: vintage.id,
                    title: vintage.vintage_name
                  })) : []
                }
              }) : []}
            treeDefaultExpandedKeys={(frames && selectedFrame) ? frames.find(frame => frame.frame_name.includes(selectedFrame)).sources.map(f => f.id) : []}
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
            <Button type="primary"
              onClick={() => onSourcesChange()}
              // disabled={localSelectedSources.length === 0}
              >
              Done
            </Button>
          </>
        }
      </Space>
    </Modal>
  )
}
export default SourceSelectionModal;