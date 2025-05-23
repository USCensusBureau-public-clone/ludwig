import { useState, useEffect, useRef } from "react";
import {
  Space, Table, Tag, Card, Button, Typography, Popconfirm,
  Badge, message, Modal, Dropdown, notification, theme, Divider,
  Checkbox, Alert
} from 'antd';
const { Paragraph, Link } = Typography;
import {
  CloudUploadOutlined,
  CopyFilled,
  EditFilled,
  DeleteFilled,
  DisconnectOutlined,
  LinkOutlined,
  QuestionCircleOutlined,
  DownOutlined, EyeOutlined, CloseOutlined,
  ShoppingCartOutlined, PlusOutlined, CheckOutlined
} from '@ant-design/icons';

import { useRecoilValue, useRecoilState } from "recoil";
import { pageLoadingAtom } from 'src/state/app/pageLoadingAtom';
import { framesAtom } from 'src/state/frame/framesAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';

import sourcesStyles from './Sources.module.scss';

import CreateOrEditSourceParentDrawer from "./CreateOrEditSourceParentDrawer";
import CreateOrEditSourceVintageDrawer from "./CreateOrEditSourceVintageDrawer";

import Requests from "src/services/Requests";

const Sources = () => {
  const [frames, setFrames] = useRecoilState(framesAtom);
  const selectedFrame = useRecoilValue(selectedFrameAtom);

  const [pageLoading, setPageLoading] = useRecoilState(pageLoadingAtom);

  const [sourceParent, setSourceParent] = useState(null);
  const [sourceParentAction, setSourceParentAction] = useState('create');
  const [sourceParentModalOpen, setSourceParentModalOpen] = useState(false);
  const createSourceParent = (event) => {
    event.stopPropagation();
    setSourceParent(null);
    setSourceParentAction('create');
    setSourceParentModalOpen(true);
  }
  const editSourceParent = (event, sourceParent) => {
    event.stopPropagation();
    setSourceParent(sourceParent);
    setSourceParentAction('edit');
    setSourceParentModalOpen(true);
  }
  const deleteSourceParent = (event, sourceParentId) => {
    event.stopPropagation();
    Requests.deleteSourceParent(sourceParentId).then(res => {
      fetchFramesData();
      message.info('Source parent has been deleted successfully!');
    });
  }
  const [sourceVintage, setSourceVintage] = useState(null);
  const [sourceVintageAction, setSourceVintageAction] = useState('create');
  const [sourceVintageModalOpen, setSourceVintageModalOpen] = useState(false);
  const createSourceVintage = (event, sourceParent) => {
    console.log(sourceParent);
    event.stopPropagation();
    setSourceParent(sourceParent);
    setSourceVintage(null);
    setSourceVintageAction('create');
    setSourceVintageModalOpen(true);
  }
  const editSourceVintage = (event, sourceVintage, sourceParent) => {
    event.stopPropagation();
    setSourceParent(sourceParent);
    setSourceVintage(sourceVintage);
    setSourceVintageAction('edit');
    setSourceVintageModalOpen(true);
  }
  const deleteSourceVintage = (event, sourceVintageId) => {
    event.stopPropagation();
    Requests.deleteSourceVintage(sourceVintageId).then(res => {
      fetchFramesData();
      message.info('Source vintage has been deleted successfully!');
    });
  }


  const sourceColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id'
    },
    {
      title: 'Name',
      dataIndex: 'source_name',
      key: 'name',
      defaultSortOrder: 'ascend',
      sorter: {
        compare: (a, b) => a.source_name && b.source_name && a.source_name.localeCompare(b.source_name)
      }
    },
    {
      title: 'Abbreviation',
      dataIndex: 'source_abbr',
      key: 'abbreviation'
    },
    {
      title: 'Description',
      dataIndex: 'source_desc',
      key: 'description'
    },
    {
      title: 'CUI Tag',
      dataIndex: 'cui_tag',
      key: 'cuiTag'
    },
    {
      title: 'Created Date',
      dataIndex: 'create_date',
      key: 'createDate'
    },
    {
      title: 'Updated Date',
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
            onClick={(e) => editSourceParent(e, record)}></Button>
          <Popconfirm title="Sure to delete?" onConfirm={(e) => { deleteSourceParent(e, record.id) }}>
            <Button type="text" shape="circle" size="small"
              icon={<DeleteFilled />}
              onClick={(e) => e.stopPropagation()}></Button>
          </Popconfirm>
        </>
      )
    }
  ];
  const generateVintageColumns = (sourceParent) => {
    return [
      {
        title: 'ID',
        dataIndex: 'id',
        key: 'id'
      },
      {
        title: 'Name',
        dataIndex: 'vintage_name',
        key: 'name'
      },
      {
        title: 'Year',
        dataIndex: 'vintage_year',
        key: 'year'
      },
      {
        title: 'Config Diff Flag',
        dataIndex: 'vintage_config_diff_flag',
        key: 'configDiffFlag'
      },
      {
        title: 'Created Date',
        dataIndex: 'create_date',
        key: 'createDate'
      },
      {
        title: 'Updated Date',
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
              onClick={(e) => editSourceVintage(e, record, sourceParent)}></Button>
            <Popconfirm title="Sure to delete?" onConfirm={(e) => { deleteSourceVintage(e, record.id) }}>
              <Button type="text" shape="circle" size="small"
                icon={<DeleteFilled />}
                onClick={(e) => e.stopPropagation()}></Button>
            </Popconfirm>
          </>
        )
      }
    ];
  }
  // useEffect(() => {
  //   console.log(frames);
  //   if (frames) {
  //     setPageLoading(false);
  //   } else {
  //     setPageLoading(true);
  //     setTimeout(() => {
  //       setPageLoading(false);
  //     }, 2000);
  //   }
  // }, [frames]);
  const fetchFramesData = () => {
    setPageLoading(true);
    Requests.getFrames().then(framesRes => {
      setFrames(framesRes.data);
    }).finally(() => {
      setPageLoading(false);
    });
  }
  return (
    <>
      <CreateOrEditSourceParentDrawer sourceParent={sourceParent} open={sourceParentModalOpen}
        onClose={(refreshData) => {
          if (refreshData) {
            fetchFramesData();
          }
          setSourceParentModalOpen(false);
        }}
        action={sourceParentAction} />
      <CreateOrEditSourceVintageDrawer sourceParent={sourceParent} sourceVintage={sourceVintage} open={sourceVintageModalOpen}
        onClose={(refreshData) => {
          if (refreshData) {
            fetchFramesData();
          }
          setSourceVintageModalOpen(false);
        }}
        action={sourceVintageAction} />
      <Card title="Sources" size="small"
        bordered={false}>
        <Table columns={sourceColumns}
          className={sourcesStyles.narrowFooter}
          dataSource={(frames && selectedFrame) ? frames.find(frame => frame.frame_name.includes(selectedFrame)).sources : []}
          rowKey="id" size="middle"
          expandable={{
            expandRowByClick: true,
            expandedRowRender: (record) => (
              <Card title="Vintages" size="small"
                bordered={false}>
                <Table columns={generateVintageColumns(record)}
                  className={sourcesStyles.nestedTableFix}
                  dataSource={record.vintages}
                  rowKey="id" size="middle"
                  footer={() => <>
                    <Button color="primary" variant="dashed" block icon={<PlusOutlined />}
                      onClick={(e) => createSourceVintage(e, record)}>
                      Add Vintage
                    </Button>
                  </>}
                />
              </Card>
            )
          }}
          footer={() => <>
            <Button color="primary" variant="dashed" block icon={<PlusOutlined />}
              onClick={createSourceParent}>
              Add Source
            </Button>
          </>}
        />
      </Card>
    </>
  )
}
export default Sources;