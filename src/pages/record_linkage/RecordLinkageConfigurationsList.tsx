import React, { useState, useEffect, useRef } from "react";
import {
  Space, Table, Tag, Card, Button, Typography, Popconfirm,
  Badge, message, Modal, Dropdown, notification, theme, Collapse
} from 'antd';
const { Paragraph, Link } = Typography;
import {
  UserAddOutlined, CloudUploadOutlined,
  CopyFilled,
  EditFilled,
  DeleteFilled,
  DisconnectOutlined,
  LinkOutlined,
  QuestionCircleOutlined,
  DownOutlined, EyeOutlined, CloseOutlined,
  ShoppingCartOutlined, PlusOutlined, CheckOutlined, PlayCircleOutlined, CaretUpOutlined
} from '@ant-design/icons';
import { useRecoilValue, useRecoilState, useResetRecoilState } from "recoil";
import { pageLoadingAtom } from 'src/state/app/pageLoadingAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';

import Requests from 'src/services/Requests';

import ConfigurationCart from "./RecordLinkageConfigurationCart";
import RecordLinkageConfigurationFullScreen from "./RecordLinkageConfigurationFullScreen";

const RecordLinkageConfigurationsList = () => {
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  const [pageLoading, setPageLoading] = useRecoilState(pageLoadingAtom);
  const [configurations, setConfigurations] = useState([]);

  const recordLinkageConfigurationColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id'
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      sorter: (a, b) => a.name && b.name && a.name.localeCompare(b.name)
    },
    {
      title: 'Source Parent IDs',
      dataIndex: 'source_parent_ids',
      //render: (_, record) => (<>{record.source_parent_ids.map(r => <Tag key={r}>{r}</Tag>)}</>),
      key: 'source_parent_ids',
    },
    {
      title: 'Source Vintages',
      dataIndex: 'source_vintage_ids',
      key: 'source_vintages'
    },
    {
      title: 'Software Used',
      dataIndex: 'software_used',
      key: 'software_used'
    }, {
      title: 'Updated',
      dataIndex: 'update_date',
      key: 'updateDate'
    },
    {
      title: <>
        <Paragraph
          editable={{
            editing: false,
            tooltip: <>
              <div>
                <EditFilled /> Edit
                <br />
                <DeleteFilled /> Delete
                <br />
                <PlayCircleOutlined /> Add to Queue
                <br />
                <CaretUpOutlined /> Promote
                {/*
              <br />
                <CopyFilled /> Clone
              <br />
                <CloudUploadOutlined /> Promote */}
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
          <Button type="text" shape="circle" size="small"
            icon={<EditFilled />}
            onClick={() => editConfiguration(record)}></Button>
          <Popconfirm title="Sure to delete?" onConfirm={() => { deleteConfiguration(record.id) }}>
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

  /** Single Configuration Operations - start */
  const [currentConfiguration, setCurrentConfiguration] = useState({});
  const [ConfigurationAction, setConfigurationAction] = useState('create');
  const [ConfigurationModalOpen, setConfigurationModalOpen] = useState(false);
  const addConfiguration = () => {
    setCurrentConfiguration({});
    setConfigurationAction('create');
    setConfigurationModalOpen(true);
  };
  const editConfiguration = (configuration) => {
    setCurrentConfiguration(configuration);
    setConfigurationAction('edit');
    setConfigurationModalOpen(true);
  };
  const deleteConfiguration = (ConfigurationId) => {
    Requests.deleteConfiguration(ConfigurationId).then(res => {
      fetchConfigurationData();
      message.info('Configuration has been deleted successfully!');
    });
  };

  const fetchConfigurationData = () => {
    Requests.getRecordLinkageConfigurations('mamba').then(res => {
      setConfigurations(res.data);
    })
  }


  useEffect(() => {
    if (selectedFrame) {
      fetchConfigurationData();
    }
  }, [selectedFrame]);

  return (
    <>
      {/* <ConfigurationCart Configuration={currentConfiguration} open={ConfigurationModalOpen}
        onClose={(refreshData: boolean) => {
          if (refreshData) { fetchConfigurationData(); }
          setConfigurationModalOpen(false);
        }}
        action={ConfigurationAction} /> */}
      <RecordLinkageConfigurationFullScreen configuration={currentConfiguration} open={ConfigurationModalOpen}
        onClose={(refreshData: boolean) => {
          if (refreshData) { fetchConfigurationData(); }
          setConfigurationModalOpen(false);
        }}
        action={ConfigurationAction} />
      <Card title={<Space>
        <span>Configuration</span>
        <Button type="primary" size="small"
          icon={<LinkOutlined />}
          onClick={addConfiguration}>Add Configuration</Button>
      </Space>}
        size="small"
        bordered={false}>
        <Table columns={recordLinkageConfigurationColumns}
          dataSource={configurations}
          rowKey="id" size="middle" />
      </Card>
    </>
  )
}
export default RecordLinkageConfigurationsList;