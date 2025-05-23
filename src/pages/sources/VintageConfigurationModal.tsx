import { useState } from 'react';
import {
  Button, Form, Input, Switch, Drawer, Space,
  Card, Collapse, Cascader, Select,
  Popconfirm
} from 'antd';
import { SaveOutlined, CloseOutlined, PlusOutlined } from '@ant-design/icons';
import FileConfigCols from './FileConfigCols';
import React from "react";

const VintageConfigurationModal = (props) => {
  const [form] = Form.useForm();
  const [regexSwitches, setRegexSwitches] = useState([]);
  const addRegexSwitch = () => {
    setRegexSwitches([...regexSwitches, false]);
  }
  const removeRegexSwitch = (idx) => {
    setRegexSwitches(regexSwitches.filter((s, i) => i != idx));
  }
  const onVisibilityChange = () => {
    if (props.open) {
      const tempRegexSwitches = [];
      form.setFieldsValue({
        cuiTag: props.configuration.cui_tag ?? '',
        sourceConfigurationLocation: props.configuration.db_source_config_location ?? '',
        destinationTable: props.configuration.destination_table ?? '',
        chunkSize: props.configuration.max_chunk_size ?? '',
        mergeFiles: props.configuration.merge_files ?? '',
        uniqueIdentifier: props.configuration.source_unique_id ?? '',
        writeToDb: props.configuration.write_to_db ? true : false,
        writeFunction: props.configuration.writeFunction ? props.configuration.writeFunction : '',
        fileConfigs: props.configuration.file_configs ?
          Object.entries(props.configuration.file_configs).map(([key, value]) => {

            if (value.is_file_naming_convention_regex) {
              tempRegexSwitches.push(true);
            } else {
              tempRegexSwitches.push(false);
            }
            setRegexSwitches(tempRegexSwitches);

            return {
              name: key,
              fileType: value.file_type ?? '',
              location: value.location ?? '',
              fileNamingConvention: value.file_naming_convention ?? '',
              cols: (value.cols && Array.isArray(value.cols)) ? value.cols : undefined
            }
          }) : undefined
      })
    } else {
      form.resetFields();
    }
  }
  const onFinish = (values) => {
    props.onClose(true, values, regexSwitches);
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
        label="CUI Tag"
        name="cuiTag"
        rules={[{ required: true, message: 'Please enter a CUI tag.' }]}>
        <Input placeholder="Enter CUI tag" />
      </Form.Item>
      <Form.Item
        label="Source Configuration Location"
        name="sourceConfigurationLocation"
        rules={[{ required: true, message: 'Please enter source configuration location.' }]}>
        <Input placeholder="Enter source configuration location" />
      </Form.Item>
      <Form.Item
        label="Destination Table"
        name="destinationTable"
        rules={[{ required: true, message: 'Please enter a destination table.' }]}>
        <Input placeholder="Enter destination table" />
      </Form.Item>
      <Collapse size="small" defaultActiveKey={['fileConfigs']} items={[
        {
          key: 'fileConfigs',
          label: 'File Configs',
          extra: <>
            <Popconfirm
              title="Naming Convention RegEx"
              description={<>
                <div>Examples of valid:</div>
                <div>my_file_(/d{`{`}2{`}`})_rsch</div>
                <div>my_({`{`}vintage_year{`}`})_rsch</div>
                <div>Examples of invalid:</div>
                <div>my_file_/d{`{`}2{`}`}_rsch</div>
                <div>my_{`{`}vintage_year{`}`}_rsch</div>
              </>}
              onConfirm={(event) => {
                event.stopPropagation();
              }}
              showCancel={false}
              placement="left"
            >
              <Button color="primary" variant="link"
                onClick={(event) => {
                  event.stopPropagation();
                }}>
                Help
              </Button>
            </Popconfirm>
          </>,
          children: <Form.List name="fileConfigs">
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
                    title={`File Config ${field.name + 1}`}
                    key={field.key}
                    extra={
                      <CloseOutlined
                        onClick={() => {
                          remove(field.name);
                          removeRegexSwitch(field.name);
                        }}
                      />
                    }
                  >
                    <Form.Item label="Name" name={[field.name, 'name']}
                      rules={[{ required: true, message: 'Please enter a name for the config file.' }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item label="File Type" name={[field.name, 'fileType']}
                      rules={[{ required: true, message: 'Please enter a type for the config file.' }]}>
                      <Cascader
                        options={[{ value: 'sas7bdat', label: 'sas7bdat' },
                        { value: 'csv', label: 'CSV' },
                        { value: 'parquet', label: 'Parquet' }]}
                      />
                    </Form.Item>
                    <Form.Item label="Location" name={[field.name, 'location']}
                      rules={[{ required: true, message: 'Please enter a location for the config file.' }]}>
                      <Input />
                    </Form.Item>
                    <Form.Item label={<Space><span>Naming Convention</span>
                      <Switch value={regexSwitches[field.name]}
                        onChange={isChecked => {
                          setRegexSwitches(
                            regexSwitches.map((s, i) => {
                              if (field.name == i) {
                                return isChecked;
                              } else {
                                return s;
                              }
                            })
                          )
                        }}
                        checkedChildren="RegEx" unCheckedChildren="RegEx" /></Space>}
                      name={[field.name, 'fileNamingConvention']}
                      rules={[
                        { required: true, message: 'Please enter a naming convention for the config file.' },
                        {
                          validator: (rule, value) => {
                            // if regex switch is turned on 
                            if (regexSwitches[field.name]) {
                              // try {
                              //   new RegExp(value);
                              //   return Promise.resolve();
                              // } catch (error) {
                              //   return Promise.reject(new Error('Invalid RegEx: ' + error));
                              // }


                              const regex = /[(].*[)]/; // Checks if a string contains at least one pair of parentheses
                              if (regex.test(value)) {
                                return Promise.resolve();
                              } else {
                                return Promise.reject(new Error('It must contain a group of some sort in the naming convention.'));
                              }
                            } else {
                              return Promise.resolve();
                            }
                          }
                        }
                      ]}>
                      <Input />
                    </Form.Item>
                    <Form.Item label="Columns">
                      <Form.List name={[field.name, 'cols']}>
                        {(subFields, subOpt) => (
                          <>
                            <FileConfigCols subOpt={subOpt} form={form} field={field} />
                          </>
                        )}
                      </Form.List>
                    </Form.Item>
                  </Card>
                ))}

                <Button type="dashed" onClick={() => {
                  addRegexSwitch();
                  add();
                }} block icon={<PlusOutlined />}>
                  Add File Config
                </Button>
              </div>
            )}
          </Form.List>
        }
      ]} />

      <Form.Item
        label="Chunk Size"
        name="chunkSize"
        rules={[{ required: true, message: 'Please enter a chunk size.' }]}>
        <Input placeholder="Enter chunk size" />
      </Form.Item>
      <Form.Item
        label="Merge Files"
        name="mergeFiles">
        <Select
          options={[{ value: true, label: 'True' }, { value: false, label: 'False' }]}
        />
      </Form.Item>
      <Form.Item
        label="Unique Identifier"
        name="uniqueIdentifier"
        rules={[{ required: true, message: 'Please enter a unique identifier.' }]}>
        <Input placeholder="Enter unique identifier" />
      </Form.Item>
      <span>Write to DB: </span>
      <Form.Item name="writeToDb" valuePropName="checked" noStyle>
        <Switch checkedChildren="Yes" unCheckedChildren="No" />
      </Form.Item>
      <span></span>
      <Form.Item name="write_function" label="Write Function">
        <Select
          options={[{ value: 'execute_values', label: 'execute_values' },
          { value: 'copy_expert', label: 'copy_expert' }]}
        />
      </Form.Item>
    </Form>
  </Drawer>
}
export default VintageConfigurationModal;