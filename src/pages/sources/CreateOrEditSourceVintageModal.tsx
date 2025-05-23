import React, { useState } from 'react';
import {
  Button, Modal, Form, Input, Select, Switch, Row, Col,
  Segmented, TreeSelect, Cascader, Tooltip
} from 'antd';
import { DownOutlined } from '@ant-design/icons';
const { TextArea } = Input;
import Requests from 'src/services/Requests';
import { useRecoilState, useRecoilValue } from "recoil";
import { selectedFrameObjectAtom } from 'src/state/frame/selectedFrameObjectAtom';


const CreateOrEditSourceVintageModal = (props) => {
  const selectedFrameObject = useRecoilValue(selectedFrameObjectAtom);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const onVisibilityChange = () => {
    if (props.open) {
      if (props.action === 'edit' || props.action === 'clone') {
        form.setFieldsValue({
          name: props.sourceVintage.vintage_name,
          year: props.sourceVintage.vintage_year,
          cuiTag: props.sourceVintage.cui_tag,
          notes: props.sourceVintage.notes ?? null,
          config: props.sourceVintage.vintage_config ? JSON.stringify(props.sourceVintage.vintage_config, null, 2) : '{}'
        })
      }
    } else {
      form.resetFields();
    }
  }
  const onFinish = (values) => {
    console.log(props.sourceParent)
    let payload = {
      source_parent_id: props.sourceParent.id,
      vintage_name: values.name,
      vintage_year: values.year,
      cui_tag: values.cuiTag,
      //if we are using the source parent then keep it, otherwise parse our config
      vintage_config: isChecked ? props.sourceParent.config : JSON.parse(values.config)
    };
    if (values.notes) {
      payload.notes = values.notes;
    }

    if (props.action === 'create') {
      setLoading(true);
      Requests.createSourceVintage(payload).then(res => {
        console.log(res);
      }).finally(() => {
        setLoading(false);
        props.onClose(true);
      })
    } else if (props.action === 'edit') {
      setLoading(true);
      Requests.editSourceVintage(props.sourceVintage.id, payload).then(res => {
        console.log(res);
      }).finally(() => {
        setLoading(false);
        props.onClose(true);
      })
    }
  }

  return <Modal
    title={<>Create or Edit Source Vintage</>}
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
            tooltip={"What is the name of your vintage?"}
            rules={[{ required: true, message: 'Please enter a vintage name.' }]}>
            <Input placeholder="Enter vintage name" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Year"
            name="year"
            tooltip={"Which year does this vintage refer to?"}
            rules={[{ required: true, message: 'Please enter a vintage year.' }]}>
            <Input placeholder="Enter vintage year" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        label="CUI Tag"
        name="cuiTag"
        tooltip={"The CUI tag for this vintage (if applicable, overrides CUI tag for the source)d"}
        rules={[{ required: true, message: 'Please enter a CUI tag.' }]}>
        <Input placeholder="Enter CUI tag" />
      </Form.Item>
      <Form.Item
        label="Notes"
        name="notes"
      >
        <TextArea rows={3} placeholder="Enter vintage notes" />
      </Form.Item>
      <Form.Item
            label="Use Source Parent Configuration?"
            name="use_source_vintage_configuration"
            tooltip={"Do you want to use the configuration for the source parent?"}>
        <input
          type="checkbox"
          checked={isChecked}
          onChange={(e) => setIsChecked(e.target.checked)}/>
      </Form.Item>
      <Form.Item
        label="Config"
        name="config"
        rules={[
          {
            validator: (rule, value) => {
              if (!isChecked) {
                try {
                  const parsed = JSON.parse(value);
                  console.log(parsed);
                  return Promise.resolve();
                } catch (err) {
                  return Promise.reject(new Error("Config is not a valid JSON. Please fix."));
                }
              }
            }
          }
        ]}
      >
        <TextArea
            disabled={isChecked}
            rows={4} placeholder="Enter vintage config" />
      </Form.Item>
    </Form>
  </Modal>
}
export default CreateOrEditSourceVintageModal;