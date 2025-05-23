import {
  Button, Form, Input, Switch, Drawer, Space,
  Card, Collapse, Typography, Cascader
} from 'antd';
const { Paragraph } = Typography;
import { SaveOutlined, CloseOutlined, PlusOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import React from "react";

const ParentConfigurationModal = (props) => {
  const [form] = Form.useForm();
  const onVisibilityChange = () => {
    if (props.open) {
      form.setFieldsValue({
        tableName: props.configuration.table_name ?? '',
        recordType: props.configuration.record_type ?? '',
        override: props.configuration.override ? true : false,
        tableAddVars: props.configuration.table_add_vars ?
          Object.entries(props.configuration.table_add_vars).map(([key, value]) => ({
            name: key,
            type: value.type ?? '',
            index: value.index ? '' : false,
            uniqueId: value.unique_id ? '' : false
          })) : undefined,
        addIndices: props.configuration.add_indices ?
          Object.entries(props.configuration.add_indices).map(([key, value]) => ({
            name: key,
            digits: value.digits ?? ''
          })) : undefined,
      });
    } else {
      form.resetFields();
    }
  }
  const onFinish = (values) => {
    console.log(values);
    props.onClose(true, values);
  }
  return <Drawer
    maskClosable={false}
    title={<>Configuration</>}
    open={props.open}
    onClose={() => props.onClose(false)}
    afterOpenChange={onVisibilityChange}
    extra={
      <Space>
        <Button type="primary"
          icon={<SaveOutlined />}
          htmlType="submit" form="configurationForm">Save</Button>
      </Space>
    }>
    <Form layout="vertical" id="configurationForm"
      onFinish={onFinish}
      form={form}>
      <Form.Item
        label="Table Name"
        name="tableName"
        tooltip={"What is the database/storage table name that you want the data stored under?"}
        rules={[{ required: true, message: 'Please enter a table name.' }]}>
        <Input placeholder="Enter table name" />
      </Form.Item>
      <Form.Item
        label="Record Type"
        name="recordType"
        tooltip={"What kinds of records are in this source."}
        rules={[{ required: true, message: 'Please enter a record type.' }]}>
        <Input placeholder="Enter record type" />
      </Form.Item>

      <Space style={{ marginBottom: 10 }}>
        <Paragraph
          editable={{
            editing: false,
            tooltip: "Do you want to delete the existing table for the source?",
            icon: <QuestionCircleOutlined />
          }}
          style={{ margin: 0 }}>
          Override:
        </Paragraph>
        <Form.Item
          name="override"
          tooltip={"If selected, creating this source will replace any existing table from this source."}
          valuePropName='checked' noStyle>
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
      </Space>

      <Collapse size="small" style={{ marginBottom: 10 }} defaultActiveKey={['tableAddVars']} items={[
        {
          key: 'tableAddVars',
          label: 'Columns to Add to the DB Table',
          children: <Form.List name="tableAddVars">
            {(fields, { add, remove }) => (
              <div
                style={{
                  display: 'flex',
                  rowGap: 4,
                  flexDirection: 'column',
                }}
              >
                {fields.map((field) => (
                  <Card
                    size="small"
                    title={`Column ${field.name + 1}`}
                    key={field.key}
                    extra={
                      <CloseOutlined
                        onClick={() => {
                          remove(field.name);
                        }}
                      />
                    }
                  >
                    <Form.Item label="Name" name={[field.name, 'name']}
                               tooltip={"Column name."}
                      rules={[{ required: true, message: 'Please enter a column name.' }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item label="Type" name={[field.name, 'type']}
                      rules={[{ required: true, message: 'Please enter a column type.' }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item label="Index" name={[field.name, 'index']} tooltip={"Do you want this variable to be an index on your table?"}
                     rules={[{ required: true, message: 'Please enter a column index.' }]}
                    >
                      <Cascader
                        options={[{ value: true, label: 'True' },
                        { value: false, label: 'False' }]}
                      />
                    </Form.Item>
                    <Form.Item label="Unique ID" name={[field.name, 'uniqueId']} tooltip={"Is the column a unique identifier for your source?"}
                     rules={[{ required: true, message: 'Please enter a column unique ID.' }]}
                    >
                      <Cascader
                        options={[{ value: true, label: 'True' },
                        { value: false, label: 'False' }]}
                      />
                    </Form.Item>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  Add a Column
                </Button>
              </div>
            )}
          </Form.List>
        }
      ]} />

      <Collapse size="small" defaultActiveKey={['addIndices']} items={[
        {
          key: 'addIndices',
          label: 'Add Indices',
          children: <Form.List name="addIndices">
            {(fields, { add, remove }) => (
              <div
                style={{
                  display: 'flex',
                  rowGap: 4,
                  flexDirection: 'column',
                }}
              >
                {fields.map((field) => (
                  <Card
                    size="small"
                    title={`Column ${field.name + 1}`}
                    key={field.key}
                    extra={
                      <CloseOutlined
                        onClick={() => {
                          remove(field.name);
                        }}
                      />
                    }
                  >
                    <Form.Item label="Column Name" name={[field.name, 'name']}
                               tooltip={"What is the database column that creates this index?"}
                      rules={[{ required: true, message: 'Please enter a name for the index.' }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item label="Digits" name={[field.name, 'digits']}
                               tooltip={"How many digits (comma separated if multiple) do you want to use for this index?"}
                      rules={[{ required: true, message: 'Please enter the digits.' }]}>
                      <Input />
                    </Form.Item>
                  </Card>
                ))}
                <Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
                  Add an Index
                </Button>
              </div>
            )}
          </Form.List>
        }
      ]} />
    </Form>
  </Drawer>
}
export default ParentConfigurationModal;