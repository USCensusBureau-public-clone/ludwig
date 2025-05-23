import {
  Space, Table, Input, Card, Button, Typography, Form, Col, Divider, Row, Checkbox,
  Badge, message, Modal, Dropdown, Cascader, theme, Drawer, Select, Tag, Flex, InputNumber
} from 'antd';
const { TextArea } = Input;
import {
  DeleteFilled
} from '@ant-design/icons';
import { useRecoilValue, useRecoilState } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { rulesInWorkloadCartAtom } from 'src/state/rule/rulesInWorkloadCartAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';
import Requests from 'src/services/Requests';
import { useState } from "react";

const WorkloadCart = (props) => {
  const frames = useRecoilValue(framesAtom);
  const [form] = Form.useForm();
  const [rulesInWorkloadCart, setRulesInWorkloadCart] = useRecoilState(rulesInWorkloadCartAtom);
  const [partitionInfo, setPartitionInfo] = useState({})
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  const getRulesInWorkloadCartColumns = () => {
    return [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id'
      },
      {
        title: 'Data Type',
        dataIndex: 'data_type',
        key: 'dataType',
      },
      {
        title: 'Created',
        dataIndex: 'create_date',
        key: 'createDate'
      },
      {
        title: 'Updated',
        dataIndex: 'update_date',
        key: 'updateDate'
      },
      {
        title: 'Rule Type',
        dataIndex: 'rule_type',
        key: 'ruleType'
      },
      {
        title: 'Vintage',
        dataIndex: 'source_vintage_year',
        key: 'vintage'
      },
      {
        title: 'Version',
        dataIndex: 'version',
        key: 'version'
      },
      {
        title: 'Remove from Cart',
        key: 'remove',
        render: (_, record) => (
          <>
            <Button type="text" shape="circle" size="small"
              icon={<DeleteFilled />}
              onClick={() => setRulesInWorkloadCart(rulesInWorkloadCart.filter(r => r.id !== record.id))}></Button>
          </>
        )
      }
    ]
  };
  const onVisibilityChange = () => {
    if (props.open) {
      Requests.findPartitionInfo().then(res => {
        setPartitionInfo(res.data);
      })
    } else {
      form.resetFields();
    }
  };
  const createWorkLoad = (values) => {
    const engineConfig = {
      template_mode: values.isTemplateMode ? values.isTemplateMode : false,
      test_mode: values.isTestMode ? values.isTestMode : false,
      debug_state_change: values.debugStateChange ? values.debugStateChange : false,
      return_final_input_state: values.returnFinalInputData ? values.returnFinalInputData : false,
      num_proc: values.numProc,

      partition_tables: values.partitionTables ?? [],
      partition_variables: values.partitionVariables ?? '',
    };
    let payload = {
      framesId: frames.find(f => f.frame_name.includes(selectedFrame))['id'],
      sourceParentId: values.source.map(ele => ele[0]),
      sourceVintageId: values.source.map(ele => ele[1]),
      description: values.description ?? '',
      version: values.version,
      workloadType: values.type,
      engineConfig: engineConfig,
      outputFile: '',
      outputDbTable: '',
      apiReturnFormat: '',
      ruleList: rulesInWorkloadCart.map(r => r.id),
      inputQuery: values.inputQuery ?? '',
      partition_tables: values.partitionTables ? values.partitionTables.map(ele=> ele[0]) : [],
      partition_variables: values.partitionVariables ? values.partitionVariables.split(',') : []
    };
    console.log(payload)
    // {
    //   partition_tables: values.partitionTables ?? [],
    //   partition_variables: values.partitionVariables ?? '',
    // },
    console.log('workload cart form', payload);
    Requests.createWorkload(payload).then(res => {
      setRulesInWorkloadCart([]);
      message.info(`Workload has been saved!`);
    }).finally(() => {
      props.onClose(true);
    })
  };

  return (
    <Drawer
      title="Rules in Workload Cart"
      open={props.open}
      onClose={() => props.onClose(false)}
      placement="bottom"
      size="large"
      afterOpenChange={onVisibilityChange}
    >
      <Row gutter={{
        xs: 8,
        sm: 16,
        md: 24,
      }}>
        <Col span={8}>
          <Form layout="vertical"
            onFinish={createWorkLoad}
            form={form}>
            <Form.Item
              label="source"
              name="source"
              rules={[
                { required: true, message: "Please choose sources used in this workload." },
                /*                {
                                  validator: (rule, value) => {
                                    if (value.length != 2) {
                                      return Promise.reject(new Error("Please pick source parent with vintage year."));
                                    } else {
                                      return Promise.resolve();
                                    }
                                  }
                                }*/
              ]}>
              <Cascader
                options={(frames && selectedFrame) ? frames.find(f => f.frame_name.includes(selectedFrame)).sources.map(source => {
                  return {
                    value: source.id,
                    label: source.source_name,
                    disableCheckbox: true,
                    children: source.vintages ? source.vintages.map(vintage => ({
                      value: vintage.id,
                      label: vintage.vintage_name
                    })) : []
                  }
                }) : []}
                placeholder="Please choose a source"
                showSearch={true}
                multiple
              />
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="type"
                  label="Please choose workload type"
                  rules={[
                    { required: true, message: "Please choose a workload type." }
                  ]}>
                  <Select placeholder="Please choose a workload type"
                    options={
                      ['ingest-create', 'ingest-update', 'extract'].map(t => ({
                        value: t,
                        key: t,
                        label: t
                      }))
                    }
                  ></Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  label="Version"
                  name="version"
                  rules={[{ required: true, message: 'Please enter a version.' }]}>
                  <Input placeholder="Enter workload version" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="description"
              label="Description"
            >
              <TextArea rows={3} placeholder="Enter rule description" />
            </Form.Item>
            <Form.Item
              name="partitionVariables"
              label="Partition Variable(s)"
            >
              <TextArea rows={3} placeholder="Enter the variable(s) name you want to partition by.  If multiple, separate by a semi-colon:" />
            </Form.Item>
            <Form.Item
              name="partitionTables"
              label="Partition Table(s)"
            >
              <Cascader
                options={(partitionInfo['tables']) ? partitionInfo['tables'].map(tab => {
                  return {
                    value: tab,
                    label: tab,
                  }
                }) : []}
                placeholder="Please choose the table(s) where the partition variable should be drawn from."
                showSearch={true}
                multiple
              />
            </Form.Item>
            <Form.Item
              name="inputQuery"
              label="DB Query to generate data"
            >
              <TextArea rows={3} placeholder="If applicable, enter the query that will generate the data for this workload here.  You do not need to specify the partitions, these will be handled by RAIDENsd." />
            </Form.Item>

            <Divider plain orientation="left" style={{ margin: '6px 0' }}>Engine Configuration</Divider>
            <Flex gap={4} wrap>
              <Form.Item name="isTestMode" valuePropName='checked' noStyle>
                <Checkbox>Test Mode</Checkbox>
              </Form.Item>
              <Form.Item name="isTemplateMode" valuePropName='checked' noStyle>
                <Checkbox>Template Mode</Checkbox>
              </Form.Item>
              <Form.Item name="debugStateChange" valuePropName='checked' noStyle>
                <Checkbox>Debug State Change</Checkbox>
              </Form.Item>
              <Form.Item name="returnFinalInputData" valuePropName='checked' noStyle>
                <Checkbox>Return Final Input Data</Checkbox>
              </Form.Item>
              <Form.Item name="numProc" noStyle rules={[
                { required: true }
              ]}>
                <InputNumber size="small" placeholder='num proc' style={{ width: 150 }} />
              </Form.Item>
            </Flex>

            <Button type="primary" htmlType="submit"
              disabled={rulesInWorkloadCart.length === 0} style={{ marginTop: 20 }}>
              Submit
            </Button>


          </Form>
        </Col>
        <Col span={16}>
          <Table columns={getRulesInWorkloadCartColumns()}
            dataSource={rulesInWorkloadCart}
            rowKey="id" size="middle" />
        </Col>
      </Row>


    </Drawer>
  )
}
export default WorkloadCart;