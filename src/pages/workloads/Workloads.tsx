import React, { useEffect, useState } from "react";
import {
  Card, Table, Tag, Typography, Popconfirm, Button, message
} from 'antd';
const { Paragraph, Link } = Typography;
import {
  DeleteFilled,
  QuestionCircleOutlined,CaretUpOutlined,
  FullscreenOutlined, FullscreenExitOutlined, PlayCircleOutlined
} from '@ant-design/icons';
import Requests from 'src/services/Requests';

import { useRecoilValue, useRecoilState } from "recoil";
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';
import { pageLoadingAtom } from 'src/state/app/pageLoadingAtom';

const Workloads = () => {
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  const [pageLoading, setPageLoading] = useRecoilState(pageLoadingAtom);

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id'
    },
    {
      title: 'Frame ID',
      dataIndex: 'frames_id',
      key: 'frames_id'
    },
    {
      title: 'Source Parent ID',
      dataIndex: 'source_parent_id',
      key: 'source_parent_id'
    },
    {
      title: 'Source Vintage ID',
      dataIndex: 'source_vintage_id',
      key: 'source_vintage_id'
    },
    {
      title: 'Workload Type',
      dataIndex: 'workload_type',
      key: 'workload_type'
    },
    {
      title: 'Version',
      dataIndex: 'version',
      key: 'version'
    },
    {
      title: 'Rule List',
      dataIndex: 'rule_list',
      key: 'rule_list',
      render: (_, record) => (
        <>{record.rule_list.map(r => <Tag key={r}>{r}</Tag>)}</>
      )
    },
    {
      title: <>
        <Paragraph
          editable={{
            editing: false,
            tooltip: <>
              <div>
                <DeleteFilled /> Delete
                <br />
                <PlayCircleOutlined /> Add to Queue
                <br />
                <CaretUpOutlined /> Promote
              </div>
            </>,
            icon: <QuestionCircleOutlined />
          }}
          style={{ margin: 0 }}>
          Actions
        </Paragraph>
      </>,
      key: 'actions',
      render: (_, record) => (
        <>
          <Popconfirm title="Sure to delete?" onConfirm={() => { deleteWorkload(record.id) }}>
            <Button type="text" shape="circle" size="small"
              icon={<DeleteFilled />}></Button>
          </Popconfirm>
          <Popconfirm title="Sure to add to job Queue?" onConfirm={() => { Requests.addWorkloadToQueue(record.id) }}>
            <Button type="text" shape="circle" size="small"
              icon={<PlayCircleOutlined />}></Button>
          </Popconfirm>
          <Popconfirm title="Promote to Which Environment?"
                      onConfirm={() => { Requests.addWorkloadToQueue(record.id) }}
          okText="ITE">
            <Button type="text" shape="circle" size="small"
              icon={<CaretUpOutlined />}></Button>
          </Popconfirm>
        </>
      )
    }
  ];
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [workloads, setWorkloads] = useState([]);
  const deleteWorkload = (workloadID) => {
    Requests.deleteWorkload(workloadID).then(res => {
      fetchWorkloadData();
      message.info('Workload has been deleted successfully!');
    })
  };
  useEffect(() => {
    if (selectedFrame) {
      fetchWorkloadData();
    }
  }, [selectedFrame]);
  const fetchWorkloadData = () => {
    setPageLoading(true);
    Requests.getWorkloads().then(res => {
      setWorkloads(res.data);
    }).finally(() => {
      setPageLoading(false);
    });
  }
  return (
    <Card size="small"
      title="Workloads"
      extra={expandedRowKeys.length === 0 ?
        <Button size="small" type="text" icon={<FullscreenOutlined />}
          onClick={(event) => {
            setExpandedRowKeys(workloads.map(r => r.id));
          }}>Show Description</Button> :
        <Button size="small" type="text" icon={<FullscreenExitOutlined />}
          onClick={(event) => {
            setExpandedRowKeys([]);
          }}>Hide Description</Button>
      }>
      <Table
        columns={columns}
        dataSource={workloads}
        rowKey="id" size="small"
        expandable={{
          expandedRowKeys: expandedRowKeys,
          showExpandColumn: false,
          expandedRowRender: (record) => <p style={{ margin: 0 }}>{record.description}</p>
        }} />
    </Card>
  )
}

export default Workloads;