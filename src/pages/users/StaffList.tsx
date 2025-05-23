import { useState, useEffect, useRef } from "react";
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
  ShoppingCartOutlined, PlusOutlined, CheckOutlined
} from '@ant-design/icons';
import { useRecoilValue, useRecoilState, useResetRecoilState } from "recoil";
import { pageLoadingAtom } from 'src/state/app/pageLoadingAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';

import Requests from 'src/services/Requests';

import ManageStaffModal from "./ManageStaffModal";

const StaffList = () => {
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  const [pageLoading, setPageLoading] = useRecoilState(pageLoadingAtom);
  const [staff, setStaff] = useState([]);
  const [roles, setRoles] = useState([]);

  const staffColumns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id'
    },
    {
      title: 'JBondID',
      dataIndex: 'username',
      key: 'username',
      sorter: (a, b) => a.username && b.username && a.username.localeCompare(b.username)
    },
    {
      title: 'Name',
      dataIndex: 'staff_name',
      key: 'name'
    },
    {
      title: 'Role',
      dataIndex: 'staff_role',
      key: 'role'
    },
    {
      title: 'Updated',
      dataIndex: 'update_date',
      key: 'updateDate'
    },
    {
      title: 'Restricted',
      children: [
        {
          title: 'Source Parent',
          dataIndex: 'source_parent_restricted',
          key: 'sourceParentRestricted',
          align: 'center',
          render: (text, record) => text === false ? 'No' : 'Yes'
        },
        {
          title: 'Source Vintage',
          dataIndex: 'source_vintage_restricted',
          key: 'sourceVintageRestricted',
          align: 'center',
          render: (text, record) => text === false ? 'No' : 'Yes'
        }
      ]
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
            onClick={() => editStaff(record)}></Button>
          <Popconfirm title="Sure to delete?" onConfirm={() => { deleteStaff(record.id) }}>
            <Button type="text" shape="circle" size="small"
              icon={<DeleteFilled />}></Button>
          </Popconfirm>
        </>
      )
    }
  ];

  /** Single Staff Operations - start */
  const [currentStaff, setCurrentStaff] = useState(null);
  const [staffAction, setStaffAction] = useState('create');
  const [staffModalOpen, setStaffModalOpen] = useState(false);
  const addStaff = () => {
    setCurrentStaff(null);
    setStaffAction('create');
    setStaffModalOpen(true);
  };
  const editStaff = (staff) => {
    setCurrentStaff(staff);
    setStaffAction('edit');
    setStaffModalOpen(true);
  };
  const deleteStaff = (staffId) => {
    Requests.deleteStaff(staffId).then(res => {
      fetchStaffData();
      message.info('Staff has been deleted successfully!');
    });
  };

  const fetchStaffData = () => {
    setPageLoading(true);
    Promise.all([
      Requests.getStaff(),
      Requests.getRoles()
    ]).then(res => {
      const [staffRes, roleRes] = res;
      console.log(staffRes, roleRes);
      setStaff(staffRes.data);
      setRoles(roleRes.data);
    }).finally(() => {
      setPageLoading(false);
    });
  }

  useEffect(() => {
    if (selectedFrame) {
      fetchStaffData();
    }
  }, [selectedFrame]);

  return (
    <>
      <ManageStaffModal staff={currentStaff} roles={roles} open={staffModalOpen}
        onClose={(refreshData: boolean) => {
          if (refreshData) { fetchStaffData(); }
          setStaffModalOpen(false);
        }}
        action={staffAction} />
      <Card title={<Space>
        <span>Staff</span>
        <Button type="primary" size="small"
          icon={<UserAddOutlined />}
          onClick={addStaff}>Add Staff</Button>
      </Space>}
        size="small"
        bordered={false}>
        <Table columns={staffColumns}
          dataSource={staff}
          rowKey="id" size="middle" />
      </Card>
    </>
  )
}
export default StaffList;