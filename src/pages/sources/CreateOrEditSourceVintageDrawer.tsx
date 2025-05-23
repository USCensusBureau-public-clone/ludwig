import { useState } from 'react';
import {
  Button, Form, Input, Select, Row, Col, Drawer, Space, Modal
} from 'antd';
import { PlusOutlined, CopyOutlined, UndoOutlined } from '@ant-design/icons';
const { TextArea } = Input;
import ReactJson from 'react-json-view';
import Requests from 'src/services/Requests';
import { useRecoilState, useRecoilValue } from "recoil";
import { selectedFrameObjectAtom } from 'src/state/frame/selectedFrameObjectAtom';
import { themeAtom } from 'src/state/theme/themeAtom';

import VintageConfigurationModal from './VintageConfigurationModal';

const CreateOrEditSourceVintageDrawer = (props) => {
  const themePreset = useRecoilValue(themeAtom);
  const selectedFrameObject = useRecoilValue(selectedFrameObjectAtom);
  const [form] = Form.useForm();
  const [vintageClone, setVintageClone] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [configuration, setConfiguration] = useState({});
  const onVisibilityChange = () => {
    if (props.open) {
      if (props.action === 'edit' || props.action === 'clone') {
        form.setFieldsValue({
          name: props.sourceVintage.vintage_name,
          year: props.sourceVintage.vintage_year,
          cuiTag: props.sourceVintage.cui_tag,
          notes: props.sourceVintage.notes ?? null
        });
        if (props.sourceVintage && props.sourceVintage.vintage_config) {
          setConfiguration(props.sourceVintage.vintage_config);
        }
      }
    } else {
      form.resetFields();
      setConfiguration({});
      setVintageClone(null);
    }
  }
  const onFinish = (values) => {
    let payload = {
      source_parent_id: props.sourceParent.id,
      vintage_name: values.name,
      vintage_year: values.year,
      cui_tag: values.cuiTag,
      vintage_config: configuration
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
      console.log(payload)
      Requests.editSourceVintage(props.sourceVintage.id, payload).then(res => {
        console.log(res);
      }).finally(() => {
        setLoading(false);
        props.onClose(true);
      })
    }
  }

  const [vintageConfigurationDrawer, setVintageConfigurationDrawer] = useState(false);

  return <Drawer
    maskClosable={false}
    title={<>Create or Edit Source Vintage</>}
    open={props.open}
    onClose={() => props.onClose(false)}
    afterOpenChange={onVisibilityChange}
    footer={[
      <Button onClick={() => props.onClose(false)} key="cancel" style={{ marginRight: 5 }}>Cancel</Button>,
      <Button form="sourceForm" key="submit" htmlType="submit" type="primary" loading={loading}>OK</Button>
    ]} size="large">
    <Form layout="vertical" id="sourceForm"
      onFinish={onFinish}
      form={form}>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: 'Please enter a vintage name.' }]}>
            <Input placeholder="Enter vintage name" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Year"
            name="year"
            rules={[{ required: true, message: 'Please enter a vintage year.' }]}>
            <Input placeholder="Enter vintage year" />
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
        label="Notes"
        name="notes"
      >
        <TextArea rows={3} placeholder="Enter vintage notes" />
      </Form.Item>
      {/* <Form.Item
        label="Use Source Parent Configuration?"
        name="use_source_vintage_configuration"
        tooltip={"Do you want to use the configuration for the source parent?"}>
        <input
          type="checkbox"
          checked={isChecked}
          onChange={(e) => setIsChecked(e.target.checked)} />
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
      </Form.Item> */}
    </Form>
    <div>
      <Space>
        <Select
          value={vintageClone}
          onChange={(e) => setVintageClone(e)}
          options={(props.sourceParent && props.sourceParent.vintages) ? props.sourceParent.vintages.map(v => ({
            value: v.id, label: `${v.vintage_name} / ${v.vintage_year}`
          })) : []} size="small" style={{
            width: 300,
          }} placeholder="Select an existing vintage to clone the configuration from" />
        <Button size="small" icon={<CopyOutlined />}
          onClick={() => {
            setConfiguration(props.sourceParent.vintages.find(v => v.id === vintageClone).vintage_config);
          }} disabled={!vintageClone}>Clone</Button>
        <Button size="small" icon={<UndoOutlined />}
          onClick={() => {
            if (props.sourceVintage && props.sourceVintage.vintage_config) {
              console.log(configuration)
              setConfiguration(props.sourceVintage.vintage_config);
            } else {
              setConfiguration({});
            }
          }}>Reset</Button>
      </Space>
    </div>
    <div style={{ margin: "10px 0" }}>
      <Space>
        <Button type="primary" onClick={() => setVintageConfigurationDrawer(true)} icon={<PlusOutlined />} size="small">
          Add/Edit Configuration
        </Button>
      </Space>
    </div>
    <ReactJson src={configuration}
      theme={themePreset === 'dark' ? 'twilight' : 'rjv-default'}
      displayObjectSize={false}
      displayDataTypes={false}
      enableClipboard={false} />
    <VintageConfigurationModal
      configuration={configuration}
      onClose={(refreshData, data, regexSwitches) => {
        if (refreshData) {
          const tempFileConfigs = {};
          data.fileConfigs.forEach((c, i) => {
            tempFileConfigs[c.name] = {
              file_type: c.fileType,
              location: c.location,
              file_naming_convention: c.fileNamingConvention,
              is_file_naming_convention_regex: regexSwitches[i]
            };
            if (c.cols && c.cols.length > 0) {
              tempFileConfigs[c.name].cols = c.cols;
            }
          })
          const tempConfig = {
            cui_tag: data.cuiTag,
            db_source_config_location: data.sourceConfigurationLocation,
            destination_table: data.destinationTable,
            max_chunk_size: data.chunkSize,
            source_unique_id: data.uniqueIdentifier,
            write_to_db: data.writeToDb,
            file_configs: tempFileConfigs,
            write_function: data.write_function
          }
          if (data.mergeFiles) {
            tempConfig.merge_files = data.mergeFiles;
          }
          setConfiguration(tempConfig);
        }
        setVintageConfigurationDrawer(false);
      }}
      open={vintageConfigurationDrawer} />
  </Drawer>
}
export default CreateOrEditSourceVintageDrawer;