import { useState } from 'react';
import {
  Button, Form, Input, Switch, Row, Col, Typography,
  Drawer, Space
} from 'antd';
const { Paragraph } = Typography;
import { QuestionCircleOutlined, PlusOutlined, UndoOutlined } from '@ant-design/icons';
const { TextArea } = Input;
import ReactJson from 'react-json-view';

import Requests from 'src/services/Requests';
import { useRecoilState, useRecoilValue } from "recoil";
import { selectedFrameObjectAtom } from 'src/state/frame/selectedFrameObjectAtom';
import { themeAtom } from 'src/state/theme/themeAtom';
import ParentConfigurationModal from './ParentConfigurationModal';

const CreateOrEditSourceParentDrawer = (props) => {
  const themePreset = useRecoilValue(themeAtom);
  const selectedFrameObject = useRecoilValue(selectedFrameObjectAtom);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [configuration, setConfiguration] = useState({});

  const [parentConfigurationDrawer, setParentConfigurationDrawer] = useState(false);

  const onVisibilityChange = () => {
    console.log(props.sourceParent);
    if (props.open) {
      if (props.action === 'edit' || props.action === 'clone') {
        form.setFieldsValue({
          name: props.sourceParent.source_name,
          abbreviation: props.sourceParent.source_abbr,
          cuiTag: props.sourceParent.cui_tag,
          description: props.sourceParent.description ?? null,
          config: props.sourceParent.source_config ? JSON.stringify(props.sourceParent.source_config, null, 2) : '{}'
        });
        if (props.sourceParent && props.sourceParent.source_config) {
          setConfiguration(props.sourceParent.source_config);
        }
      }
    } else {
      form.resetFields();
      setConfiguration({});
    }
  }

  const onFinish = (values) => {
    let payload = {
      frames_id: selectedFrameObject.id,
      source_name: values.name,
      source_abbr: values.abbreviation,
      cui_tag: values.cuiTag,
      source_config: configuration
    };
    if (values.description) {
      payload.source_desc = values.description;
    }

    if (props.action === 'create') {
      setLoading(true);
      Requests.createSourceParent(payload).then(res => {
      }).finally(() => {
        setLoading(false);
        props.onClose(true);
      })
    } else if (props.action === 'edit') {
      setLoading(true);
      Requests.editSourceParent(props.sourceParent.id, payload).then(res => {
      }).finally(() => {
        setLoading(false);
        props.onClose(true);
      })
    }
  }

  return <Drawer
    maskClosable={false}
    title={<>Create or Edit Source Parent</>}
    open={props.open}
    onClose={() => props.onClose(false)}
    afterOpenChange={onVisibilityChange}
    footer={[
      <Button onClick={() => props.onClose(false)} key="cancel" style={{ marginRight: 5 }}>Cancel</Button>,
      <Button form="sourceForm" key="submit" htmlType="submit" type="primary" loading={loading}>OK</Button>
    ]}
    size="large">
    <Form layout="vertical" id="sourceForm"
      onFinish={onFinish}
      form={form}>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Name"
            name="name"
            tooltip={"This is the name of your source.  It does not have to be the table name."}
            rules={[{ required: true, message: 'Please enter a source name.' }]}>
            <Input placeholder="Enter source name" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Source Abbreviation"
            name="abbreviation"
            tooltip={"Typically, this will be the database table name of your source."}
            rules={[{ required: true, message: 'Please enter a source abbreviation.' }]}>
            <Input placeholder="Enter source abbreviation" />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item
        label="CUI Tag"
        name="cuiTag"
        tooltip={"The CUI tag for the source."}
        rules={[{ required: true, message: 'Please enter a CUI tag.' }]}>
        <Input placeholder="Enter CUI tag" />
      </Form.Item>
      <Form.Item
        label="Description"
        name="description"
      >
        <TextArea rows={3} placeholder="Enter source parent description" />
      </Form.Item>

      {/* <Space>
        <Paragraph
          editable={{
            editing: false,
            tooltip: "Click if you want to have RAIDEN return the final state of any INPUT data.",
            icon: <QuestionCircleOutlined />
          }}
          style={{ margin: 0 }}>
          Return Final Input State:
        </Paragraph>
        <Form.Item
          name="returnFinalInputState"
          valuePropName='checked' noStyle
          tooltip="Click if you want to have RAIDEN return the final state of any INPUT data.">
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
      </Space> */}

      <div style={{ margin: "10px 0" }}>
        <Space>
          <Button type="primary" onClick={() => setParentConfigurationDrawer(true)} icon={<PlusOutlined />} size="small">
            Add/Edit Configuration
          </Button>
          <Button size="small" icon={<UndoOutlined />}
            onClick={() => {
              if (props.sourceParent && props.sourceParent.source_config) {
                setConfiguration(props.sourceParent.source_config);
              } else {
                setConfiguration({});
              }
            }}>Reset</Button>
        </Space>
      </div>
      <ReactJson src={configuration}
        theme={themePreset === 'dark' ? 'twilight' : 'rjv-default'}
        displayObjectSize={false}
        displayDataTypes={false}
        enableClipboard={false} />
      <ParentConfigurationModal
        configuration={configuration}
        onClose={(refreshData, data) => {
          if (refreshData) {
            const tempTableAddVars = {};

            data.tableAddVars?.forEach(v => {
              tempTableAddVars[v.name] = {
                index: v.index,
                type: v.type
              };
              if (v.index) {
                tempTableAddVars[v.name].index = v.index[0];
              }
              if (v.uniqueId) {
                tempTableAddVars[v.name].unique_id = v.uniqueId[0];
              }
            });

            const tempAddIndices = {};
            data.addIndices?.forEach(i => {
              tempAddIndices[i.name] = {
                digits: i.digits
              }
            });

            const tempConfig = {
              table_name: data.tableName,
              record_type: data.recordType,
              override: data.override ? true : false,
              table_add_vars: tempTableAddVars ?? null,
              add_indices: tempAddIndices ?? null
            };

            setConfiguration(tempConfig);
          }
          setParentConfigurationDrawer(false);
        }}
        open={parentConfigurationDrawer} />
    </Form>
  </Drawer>
}
export default CreateOrEditSourceParentDrawer;