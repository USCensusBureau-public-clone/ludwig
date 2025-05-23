import React, { useState } from 'react';
import {
  Button, Modal, Form, Input, Select, Switch, Row, Col,
  Segmented, TreeSelect, Cascader, Tooltip, Divider
} from 'antd';
import { DownOutlined } from '@ant-design/icons';
const { TextArea } = Input;
import Requests from 'src/services/Requests';
import { useRecoilState, useRecoilValue } from "recoil";
import { selectedFrameObjectAtom } from 'src/state/frame/selectedFrameObjectAtom';

const CreateOrEditSourceParentModal = (props) => {
  const selectedFrameObject = useRecoilValue(selectedFrameObjectAtom);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [finalInputChange, setFinalInputChange] = useState(false)
  const onVisibilityChange = () => {
    if (props.open) {
      if (props.action === 'edit' || props.action === 'clone') {
        form.setFieldsValue({
          name: props.sourceParent.source_name,
          abbreviation: props.sourceParent.source_abbr,
          cuiTag: props.sourceParent.cui_tag,
          description: props.sourceParent.description ?? null,
          config: props.sourceParent.source_config ? JSON.stringify(props.sourceParent.source_config, null, 2) : '{}'
        })
      }
    } else {
      form.resetFields();
    }
  }

   const handleReturnFinalInputChange = () => {
    setFinalInputChange(!finalInputChange);
  };

  const onFinish = (values) => {
    console.log(values)
    // parsing the config values
    //const config = JSON.parse(values.config)
    const config = {}
    ///adding to the config raiden values
    config['raiden_engine_config'] = {
      template_mode: false,
      test_mode: true,
      return_final_input_state: finalInputChange,
      debug_state_change: true,
      num_proc: 1
    }
    let payload = {
      frames_id: selectedFrameObject.id,
      source_name: values.name,
      source_abbr: values.abbreviation,
      cui_tag: values.cuiTag,
      source_config: config
    };
    if (values.description) {
      payload.source_desc = values.description;
    }

    if (props.action === 'create') {
      setLoading(true);
      Requests.createSourceParent(payload).then(res => {
        console.log(res);
      }).finally(() => {
        setLoading(false);
        props.onClose(true);
      })
    } else if (props.action === 'edit') {
      setLoading(true);
      Requests.editSourceParent(props.sourceParent.id, payload).then(res => {
        console.log(res);
      }).finally(() => {
        setLoading(false);
        props.onClose(true);
      })
    }
  }

  return <Modal
    title={<>Create or Edit Source Parent</>}
    open={props.open}
    onCancel={() => props.onClose(false)}
    afterOpenChange={onVisibilityChange}
    footer={[
      <Button onClick={() => props.onClose(false)} key="cancel">Cancel</Button>,
      <Button form="sourceForm" key="submit" htmlType="submit" type="primary" loading={loading}>OK</Button>
    ]}>
    <Form layout="vertical" id="sourceForm"
      onFinish={onFinish}
      form={form}>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: 'Please enter a source name.' }]}>
            <Input placeholder="Enter source name" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Abbreviation"
            name="abbreviation"
            rules={[{ required: true, message: 'Please enter a source abbreviation.' }]}>
            <Input placeholder="Enter source abbreviation" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        label="CUI Tag"
        name="cuiTag"
        rules={[{ required: true, message: 'Please enter a CUI tag.' }]}>
        <Input placeholder="Enter CUI tag" />
      </Form.Item>
      <Form.Item
        label="Description"
        name="description"
      >
        <TextArea rows={3} placeholder="Enter source parent description" />
      </Form.Item>

      {/*<Form.Item
        label="Config"
        name="config"
        rules={[
          {
            validator: (rule, value) => {
              try {
                const parsed = JSON.parse(value);
                console.log(parsed);
                return Promise.resolve();
              } catch (err) {
                return Promise.reject(new Error("Config is not a valid JSON. Please fix."));
              }
            }
          }
        ]}
      >
      </Form.Item>*/}
      <Row gutter={16}>
     <Divider orientation="left">RAIDEN Configuration options</Divider>
        <Col span={12}>
          <Form.Item
            label="Return Final Input State"
            name="return_final_input_state"
            tooltip={"Click if you want to have RAIDEN return the final state of any INPUT data."}>
            <input
          type="checkbox"
          checked={finalInputChange}
          onChange={handleReturnFinalInputChange}
        />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  </Modal>
}
export default CreateOrEditSourceParentModal;