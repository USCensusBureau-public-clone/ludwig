import { useState } from "react";
import {
  Space, Table, Input, Card, Button, Typography, Form, Col, Divider, Row, Collapse,
  Badge, message, Modal, Dropdown, Cascader, theme, Drawer, Select, Checkbox, Tooltip,
  Switch, Steps
} from 'antd';

const { Paragraph } = Typography;
import {
  DeleteFilled, CloseOutlined
} from '@ant-design/icons';
import ReactJson from 'react-json-view';
import { useRecoilValue, useRecoilState } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { themeAtom } from 'src/state/theme/themeAtom';
import Requests from 'src/services/Requests';

const testOptions = [{ value: '=', label: 'Equals' },
{ value: '!=', label: 'Does not equal' },
{ value: '>', label: 'Greater Than' },
{
  value: '>=',
  label: 'Greater Than or Equal to'
},
{ value: '<', label: 'Less Than' },
{
  value: '<=',
  label: 'Less Than or Equal to'
}]

const selectOptions = {
  'demo_frame': [
    {
      value: 'age',
      path_info: { path: "record_characteristics->'demographic_details'->>'age' ", var_label: "age" },
      label: 'age'
    },
    {
      value: 'race',
      path_info: { path: "record_characteristics->'demographic_details'->>'race' ", var_label: "race" },
      label: 'race'
    },
    {
      value: 'income',
      path_info: { path: "record_characteristics->'demographic_details'->>'income' ", var_label: "income" },
      label: 'income'
    }],
  'business_frame':
    [{
      value: 'empunit',
      path_info: { path: "record_characteristics->>'empunit_typ' ", var_label: "empunit_typ" },
      label: 'Unit Type'
    },
    { value: 'zip3', path_info: { path: "zip3", var_label: "zip3" }, label: "Zip (3)" }],
  'job_frame': [
    {
      value: 'earn_2024',
      path_info: { path: "record_characteristics->'earnings'->>'2024' ", var_label: "earnings_2024" },
      label: '2024 Earnings'
    },
    {
      value: 'earn_2023',
      path_info: { path: "record_characteristics->'earnings'->>'2023' ", var_label: "earnings_2023" },
      label: '2023 Earnings'
    },
    { value: 'end', path_info: { path: "record_characteristics->>'end' ", var_label: "end" }, label: '2023 Earnings' }
  ]
}

const CreateOrEditFrameLinkageFullScreen = (props) => {
  const themePreset = useRecoilValue(themeAtom);
  const [form] = Form.useForm();
  const frames = [{ name: 'demo_frame', label: 'Demo' }, {
    name: 'business_frame',
    label: 'Business'
  }, { name: 'job_frame', label: 'Job' }];
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState({});
  const [frameOneValue, setFrameOneValue] = useState('');
  const [frameTwoValue, setFrameTwoValue] = useState('')

  const [columnView, setColumnView] = useState(24);
  const [currentPayload, setCurrentPayload] = useState({});

  const frameOneOnChange = (value) => {
    setFrameOneValue(value)
  }
  const frameTwoOnChange = (value) => {
    setFrameTwoValue(value)
  }
  const onFinish = (values) => {
    {
      // let payload = {
      //   frame_1: values.frameOne,
      //   frame_2: values.frameTwo,
      //   frame_1_linkage_key: values.keyOne,
      //   frame_2_linkage_key: values.keyTwo,
      //   frame_1_selection_statement: values.sqlOne ? values.sqlOne : null,
      //   frame_2_selection_statement: values.sqlTwo ? values.sqlTwo : null,
      //   frame_1_variable_paths: values.variablesOne ? selectOptions[frameOneValue].map(u => u.path_info.path + ' as ' + u.path_info.var_label).join(", ") : '*',
      //   frame_2_variable_paths: values.variablesTwo ? selectOptions[frameTwoValue].map(u => u.path_info.path + ' as ' + u.path_info.var_label).join(", ") : '*',
      //   frame_1_variable_names: values.variablesOne ? selectOptions[frameOneValue].map(u => frameOneValue + '.' + u.path_info.var_label).join(", ") : frameOneValue + '.*',
      //   frame_2_variable_names: values.variablesTwo ? selectOptions[frameTwoValue].map(u => frameTwoValue + '.' + u.path_info.var_label).join(", ") : frameTwoValue + '.*',
      // };
      // console.log(payload)
      // setLoading(true);
      // Requests.createFrameLinkage(payload).then(res => {
      //   console.log(res);
      //   setResult(res.data);
      // }).finally(() => {
      //   setLoading(false);
      // })

      let payload = { sources: values.sources };
      // setLoading(true);
      // Requests.createFrameLinkage(payload).then(res => {
      //   console.log(res);
      //   setResult(res.data);
      // }).finally(() => {
      //   setLoading(false);
      // })
    }
  }
  const defaultFieldValues = {
    frame: '',
    linkageKey: '',
    variables: [],
    filters: []
  };
  const onVisibilityChange = () => {
    if (props.open) {
      form.setFieldsValue({
        sources: [defaultFieldValues]
      });
      setCurrentPayload(form.getFieldsValue(true));
    } else {
      form.resetFields();
    }
  }
  return (
    <Drawer
      afterOpenChange={onVisibilityChange}
      styles={{ wrapper: { height: '100vh' } }}
      title={<Space>Create or Edit Frame Linkage
        <Button onClick={() => {
          // form.resetFields()
          form.setFieldValue('sources', [...form.getFieldValue('sources'), defaultFieldValues]);
          console.log(
            form.getFieldsValue(true), form.getFieldInstance('sources'), form.getFieldValue('sources')
          )

        }} type="primary" size="small">
          + Add Source
        </Button>
        <Select
          value={columnView} size="small" onChange={(e) => setColumnView(e)}
          options={[
            { value: 24, label: 'One Column View' }, { value: 12, label: 'Two Column View' }, { value: 8, label: 'Three Column View' }
          ]}
        />
      </Space >}
      open={props.open}
      onClose={() => props.onClose(false)}
      placement="bottom"
      footer={
        [
          <Button onClick={() => props.onClose(false)} key="cancel" style={{ marginRight: 5 }}>Cancel</Button>,
          <Button form="linkageForm" key="submit" htmlType="submit" type="primary" loading={loading}>OK</Button>
        ]} >
      <Form layout="vertical" id="linkageForm"
        onFinish={onFinish}
        form={form}>
        <Row gutter={8}>
          <Form.List name="sources">
            {(fields, fieldOptions) => (
              <>
                {fields.map((field) => (
                  <>
                    <Col span={columnView} key={field.key}>
                      <Card title={`Source ${field.name + 1}`} size="small" style={{ marginBottom: 5 }}
                        extra={
                          <CloseOutlined
                            onClick={() => {
                              fieldOptions.remove(field.name);
                            }}
                          />
                        }>
                        <Form.Item
                          label="Frame"
                          name={[field.name, 'frame']}
                          rules={[
                            { required: true, message: "Please choose the first frame in your linkage." },
                          ]}>
                          <Select
                            options={frames ? frames.map(f => ({
                              value: f.name,
                              label: f.label
                            })) : []}
                            placeholder="Please choose a frame"
                            onChange={frameOneOnChange} />
                        </Form.Item>
                        <Form.Item
                          label="Linkage Key"
                          name={[field.name, 'linkageKey']}
                        >
                          <Select
                            options={[
                              {
                                value: 'MAFID',
                                label: 'MAFID'
                              },
                              {
                                value: 'PIK',
                                label: 'PIK'
                              },
                              {
                                value: 'EIN',
                                label: 'EIN'
                              }
                            ]}
                            placeholder="Please choose a linkage key" />
                        </Form.Item>
                        <Form.Item
                          label="Variables Selected"
                          name={[field.name, 'variables']}
                        >
                          <Cascader
                            options={selectOptions[frameOneValue]}
                            multiple />
                        </Form.Item>
                        <Form.Item label="Filters">
                          <Form.List name={[field.name, 'filters']}>
                            {(fields, { add, remove }) => (
                              <>
                                {
                                  fields.map(field => (
                                    <Row key={field.key} gutter={4}>
                                      <Col span={8}>
                                        <Form.Item
                                          name={[field.name, "variables"]}>
                                          <Cascader
                                            options={selectOptions[frameOneValue]}
                                            multiple
                                            placeholder="variables" />
                                        </Form.Item>
                                      </Col>
                                      <Col span={7}>
                                        <Form.Item
                                          name={[field.name, "VariablesOperator"]}>
                                          <Select
                                            options={testOptions}
                                            placeholder="Operator" />
                                        </Form.Item>
                                      </Col>
                                      <Col span={8}>
                                        <Form.Item
                                          name={[field.name, "VariablesValue"]}>
                                          <Input placeholder="Value" />
                                        </Form.Item>
                                      </Col>
                                      <Col span={1}>
                                        <CloseOutlined
                                          onClick={() => {
                                            remove(field.name);
                                          }}
                                        />
                                      </Col>
                                    </Row>
                                  ))
                                }
                                < Button type="dashed" onClick={() => add()} block>
                                  + Add Filters
                                </Button>
                              </>
                            )}
                          </Form.List>
                        </Form.Item>
                      </Card>
                    </Col>
                  </>
                ))}
              </>
            )}
          </Form.List>



          {/* <Col span={12}>
            <Card title="Source Two" size="small">
              <Form.Item
                label="Frame"
                name="frameTwo"
                rules={[
                  { required: true, message: "Please choose the second frame in your linkage." },
                ]}>
                <Select
                  options={frames ? frames.map(f => ({
                    value: f.name,
                    label: f.label
                  })) : []}
                  placeholder="Please choose a frame"
                  onChange={frameTwoOnChange} />
              </Form.Item>
              <Form.Item
                label="Linkage Key"
                name="keyTwo"
                rules={[
                  { required: true, message: "Please choose the second linkage key in your linkage." },
                ]}>
                <Select
                  options={[
                    {
                      value: 'MAFID',
                      label: 'MAFID'
                    },
                    {
                      value: 'PIK',
                      label: 'PIK'
                    },
                    {
                      value: 'EIN',
                      label: 'EIN'
                    }
                  ]}
                  placeholder="Please choose a linkage key" />
              </Form.Item>
              <Form.Item
                label="Variables Selected"
                name="variablesTwo"
              >
                <Cascader
                  options={selectOptions[frameTwoValue]}
                  multiple />
              </Form.Item>
              <Form.Item label="Filters">
                <Form.List name="filtersTwo">
                  {(fields, { add, remove }) => (
                    <>
                      {
                        fields.map(field => (
                          <Row key={field.key} gutter={4}>
                            <Col span={8}>
                              <Form.Item
                                name={[field.name, "variablesTwo"]}>
                                <Cascader
                                  options={selectOptions[frameTwoValue]}
                                  multiple
                                  placeholder="variables" />
                              </Form.Item>
                            </Col>
                            <Col span={7}>
                              <Form.Item
                                name={[field.name, "VariablesTwoOperator"]}>
                                <Select
                                  options={testOptions}
                                  placeholder="Operator" />
                              </Form.Item>
                            </Col>
                            <Col span={8}>
                              <Form.Item
                                name={[field.name, "VariablesTwoValue"]}>
                                <Input placeholder="Value" />
                              </Form.Item>
                            </Col>
                            <Col span={1}>
                              <CloseOutlined
                                onClick={() => {
                                  remove(field.name);
                                }}
                              />
                            </Col>
                          </Row>
                        ))
                      }
                      < Button type="dashed" onClick={() => add()} block>
                        + Add Filters
                      </Button>
                    </>
                  )}
                </Form.List>
              </Form.Item>
            </Card>
          </Col> */}
        </Row>
        <Row style={{ maxHeight: 400, overflow: 'auto', marginBottom: 10 }}>
          <Col span={24}>
            <Card title={<>Payload <Button type="primary" size="small"
              onClick={() => setCurrentPayload(form.getFieldsValue(true))}>Refresh</Button></>} size="small"
              extra={<>

              </>}>
              <ReactJson src={currentPayload}
                theme={themePreset === 'dark' ? 'twilight' : 'rjv-default'}
                displayObjectSize={false}
                displayDataTypes={false}
                enableClipboard={false} />
            </Card>
          </Col>
        </Row>
        <Row>
          <Col span={24}>
            <Card title="Result" size="small">
              <ReactJson src={result}
                theme={themePreset === 'dark' ? 'twilight' : 'rjv-default'}
                displayObjectSize={false}
                displayDataTypes={false}
                enableClipboard={false} />
            </Card>
          </Col>
        </Row>
      </Form>
    </Drawer >
  )
}
export default CreateOrEditFrameLinkageFullScreen;