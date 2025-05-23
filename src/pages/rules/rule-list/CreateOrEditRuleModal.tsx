import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useNavigate } from 'react-router-dom';
import {
  Button, Modal, Form, Input, Select, Switch, Row, Col,
  Segmented, TreeSelect, Cascader, Tooltip
} from 'antd';
import { DownOutlined } from '@ant-design/icons';
const { TextArea } = Input;
import Requests from 'src/services/Requests';

import { useRecoilState, useRecoilValue } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';

const CreateOrEditRuleModal = (props) => {
  const frames = useRecoilValue(framesAtom);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const [navToRule, setNavToRule] = useState(true);
  const [selectedFrame, setSelectedFrame] = useRecoilState(selectedFrameAtom);
  const onVisibilityChange = () => {
    if (props.open) {
      if (props.action === 'edit' || props.action === 'clone') {
        console.log(props.rule);
        form.setFieldsValue({
          source: [props.rule.source_parent_id, props.rule.source_vintage_id],
          name: props.rule.rule_name,
          ruleType: props.rule.rule_type,
          ruleExecutionLevel: props.rule.rule_execution_level,
          dataType: props.rule.data_type,
          version: props.rule.version,
          description: props.rule.description,
          internal: props.rule.internal ? true : false
        })
      }
    } else {
      form.resetFields();
    }
  };

  const onFinish = (values) => {
    const selectedSourceParent = frames.find(frame => frame.frame_name.includes(selectedFrame)).sources.find(s => s.id == values.source[0]);
    const selectedSourceVintage = selectedSourceParent.vintages.find(v => v.id == values.source[1]);
    let payload = {
      frames_id: frames.find(frame => frame.frame_name.includes(selectedFrame)).id,
      source_parent_id: selectedSourceParent.id,
      source_parent_name: selectedSourceParent.source_name,
      source_vintage_id: selectedSourceVintage.id,
      source_vintage_year: selectedSourceVintage.vintage_year,
      rule_name: values.name,
      rule_type: values.ruleType,
      rule_execution_level: values.ruleExecutionLevel,
      data_type: values.dataType,
      version: values.version,
      description: values.description ?? '',
      internal: values.internal ?? false,
    }
    if (props.action === 'edit') {
      Requests.updateRule(props.rule.id, payload).then(res => {
        if (navToRule) {
          navigate(`/rule/${props.rule.id}`);
        }
      }).finally(() => {
        props.onClose(true);
      })
    }
    if (props.action === 'create') {
      payload.source_code = '';
      payload.syntax = 'raiden';
      Requests.createRule(payload).then(res => {
        if (navToRule) {
          navigate(`/rule/${res.data.id}`);
        }
      }).finally(() => {
        props.onClose(true);
      })
    }
  }

  return <Modal
    title={<>
      Create or Edit Rule <Tooltip title="Navigate to the rule details or stay 
    on the home page after finish"><Switch
          checked={navToRule} onChange={() => setNavToRule(!navToRule)}
          checkedChildren="Navigate" unCheckedChildren="Stay" /></Tooltip>
    </>}
    open={props.open}
    onCancel={() => props.onClose(false)}
    afterOpenChange={onVisibilityChange}
    footer={[
      <Button onClick={() => props.onClose(false)} key="cancel">Cancel</Button>,
      <Button form="ruleForm" key="submit" htmlType="submit" type="primary">OK</Button>
    ]}>
    <Form layout="vertical" id="ruleForm"
      onFinish={onFinish}
      form={form}>
      <Form.Item
        label="Source"
        name="source"
        rules={[
          { required: true, message: "Please choose a source." },
          {
            validator: (rule, value) => {
              if (value && value.length != 2) {
                return Promise.reject(new Error("Please pick source parent with vintage year."));
              } else {
                return Promise.resolve();
              }
            }
          }
        ]}>
        <Cascader
          options={(frames && selectedFrame) ? frames.find(frame => frame.frame_name.includes(selectedFrame)).sources.map(source => {
            return {
              value: source.id,
              label: source.source_name,
              children: source.vintages ? source.vintages.map(vintage => ({
                value: vintage.id,
                label: vintage.vintage_name
              })) : []
            }
          }) : []}
          placeholder="Please choose a source"
          showSearch={true}
        />
      </Form.Item>
      <Form.Item
        label="Name"
        name="name"
        rules={[{ required: true, message: 'Please enter a name.' }]}>
        <Input placeholder="Enter rule name" />
      </Form.Item>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Rule Type"
            name="ruleType"
            rules={[{ required: true, message: 'Please enter a type.' }]}>
            <Input placeholder="Enter rule type (ex. inject)" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Level"
            name="ruleExecutionLevel"
            rules={[{ required: true, message: 'Please enter an execution level.' }]}>
            <Input placeholder="Enter rule level (ex. singular)" />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Data Type"
            name="dataType"
            rules={[{ required: true, message: 'Please enter a data type.' }]}>
            <Input placeholder="Enter rule data type (ex. dict)" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Version"
            name="version"
            rules={[{ required: true, message: 'Please enter a version.' }]}>
            <Input placeholder="Enter rule version" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        name="description"
        label="Description"
      >
        <TextArea rows={3} placeholder="Enter rule description" />
      </Form.Item>
      <Row gutter={24}>
        <Col>
          <span>Internal: </span>
          <Form.Item name="internal" valuePropName='checked' noStyle>
            <Switch checkedChildren="Yes" unCheckedChildren="No" />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  </Modal>
}

export default CreateOrEditRuleModal;