import { useState, useEffect, useRef } from "react";
import { useNavigate } from 'react-router-dom';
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
import CreateOrEditFrameLinkageFullScreen from "./CreateOrEditFrameLinkageFullScreen";

const FrameLinkagesList = () => {
  const [frameLinkageModalOpen, setFrameLinkageModalOpen] = useState(false);
  const [currentFrameLinkage, setCurrentFrameLinkage] = useState(null);
  const addFrameLinkage = () => {
    setCurrentFrameLinkage(null);
    setFrameLinkageModalOpen(true);
  }
  const editFrameLinkage = (linkage) => {
    setCurrentFrameLinkage(linkage);
    setFrameLinkageModalOpen(true);
  }

  return (
    <>
      <CreateOrEditFrameLinkageFullScreen
        open={frameLinkageModalOpen}
        linkage={currentFrameLinkage}
        onClose={(refreshData: boolean) => {
          if (refreshData) { console.log('refresh data') }
          setFrameLinkageModalOpen(false);
        }} />

      <Card title={<Space>
        <span>Frame Linkages</span>
        <Button type="primary" size="small"
          icon={<LinkOutlined />}
          onClick={addFrameLinkage}>Add Frame Linkage</Button>
      </Space>}
        size="small"
        bordered={false}>
        hello
      </Card>
    </>
  )
}
export default FrameLinkagesList;