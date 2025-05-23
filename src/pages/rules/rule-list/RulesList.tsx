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
import Highlighter from 'react-highlight-words';
import { useRecoilValue, useRecoilState } from "recoil";
import { globalSearchTermAtom } from 'src/state/app/globalSearchTermAtom';
import { pageLoadingAtom } from 'src/state/app/pageLoadingAtom';
import { rulesAtom } from 'src/state/rule/rulesAtom';
import { rulesInWorkloadCartAtom } from 'src/state/rule/rulesInWorkloadCartAtom';
import { framesAtom } from 'src/state/frame/framesAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';
import { selectedFrameObjectAtom } from 'src/state/frame/selectedFrameObjectAtom';
import { selectedSourcesAtom } from 'src/state/frame/selectedSourcesAtom';

import Requests from 'src/services/Requests';

import CreateOrEditRuleModal from './CreateOrEditRuleModal';
import WorkloadCart from './WorkloadCart';

import patchStyles from 'src/styles/patch.module.scss';

const RulesList = () => {
  let navigate = useNavigate();
  const frames = useRecoilValue(framesAtom);
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  const selectedFrameObject = useRecoilValue(selectedFrameObjectAtom);
  const selectedSources = useRecoilValue(selectedSourcesAtom);
  const [pageLoading, setPageLoading] = useRecoilState(pageLoadingAtom);
  const globalSearchTerm = useRecoilValue(globalSearchTermAtom);
  const [regularRules, setRegularRules] = useRecoilState(rulesAtom);

  /** Single Rule Operations - start */
  const [rule, setRule] = useState(null);
  const [rulesInWorkloadCart, setRulesInWorkloadCart] = useRecoilState(rulesInWorkloadCartAtom);
  const [ruleAction, setRuleAction] = useState('create');
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [workloadCartOpen, setWorkloadCartOpen] = useState(false);
  const editRule = (rule) => {
    setRule(rule);
    setRuleAction('edit');
    setRuleModalOpen(true);
  }
  const deleteRule = (ruleId) => {
    Requests.deleteRule(ruleId).then(res => {
      fetchRulesData();
      message.info('Rule has been deleted successfully!');
    });
  }

  const fetchRulesData = () => {
    setPageLoading(true);
    Requests.getRules().then(res => {
      setRegularRules(res.data);
    }).finally(() => {
      setPageLoading(false);
    });
  }

  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const getRulesColumns = () => {
    return [
      {
        title: 'Rule ID',
        dataIndex: 'id',
        key: 'id',
        render: (_, record) => <>
          <Link
            onClick={() => navigate('/rule/' + record.id)}
          >{record.id}</Link>
        </>
      },
      {
        title: "Name",
        dataIndex: 'rule_name',
        key: 'name',
        render: (text, record) => (
          <Highlighter
            style={{
              margin: 0,
            }}
            highlightStyle={{
              backgroundColor: '#ffc069',
              padding: 0,
            }}
            searchWords={[globalSearchTerm]}
            autoEscape
            textToHighlight={(record.rule_name && typeof record.rule_name === "string") ? record.rule_name : ''}
          />
        )
      },
      {
        title: 'Source',
        key: 'source',
        children: [
          {
            align: 'center',
            title: 'Frame Name',
            key: 'frameName',
            render: (_, record) => <>
              {selectedFrameObject ? selectedFrameObject.frame_name : ''}
            </>
          },
          {
            align: 'center',
            // title: 'Source Parent Name',
            title: 'Source',
            dataIndex: 'source_parent_name',
            key: 'sourceParentName',
            defaultSortOrder: 'ascend',
            sortDirections: ['ascend', 'descend'],
            sorter: {
              compare: (a, b) => a.source_parent_name && b.source_parent_name && a.source_parent_name.localeCompare(b.source_parent_name),
              multiple: 2
            }
          },
          {
            align: 'center',
            // title: 'Source Vintage Year',
            title: 'Vintage',
            dataIndex: 'source_vintage_year',
            key: 'sourceVintageYear',
            defaultSortOrder: 'ascend',
            sortDirections: ['ascend', 'descend'],
            sorter: {
              compare: (a, b) => a.source_vintage_year && b.source_vintage_year && a.source_vintage_year.localeCompare(b.source_vintage_year),
              multiple: 1
            },
            render: (_, record) => `${record.source_vintage_year} (${record.source_vintage_id})`
          }
        ]
      },
      // {
      //   title: 'Rule Name',
      //   dataIndex: 'ruleName',
      //   key: 'ruleName',
      // },
      {
        title: 'Data Type',
        dataIndex: 'data_type',
        key: 'dataType',
      },
      {
        title: 'Created By',
        dataIndex: 'created_by',
        key: 'createBy'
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
        title: 'Version',
        dataIndex: 'version',
        key: 'version'
      },
      {
        title: <>
          Workload Cart
          {/* <Badge count={rulesInWorkloadCart.length}>
            <Button type="text" icon={<ShoppingCartOutlined style={{
              fontSize: 26
            }} />} />
          </Badge> */}
        </>,
        key: 'workloadCart',
        render: (_, record) => (
          <>
            {
              rulesInWorkloadCart.find(r => r.id === record.id) ?
                < Button icon={<CheckOutlined />} size="small"
                // onClick={() => setRulesInWorkloadCart([...rulesInWorkloadCart, record])}
                >
                  Added to Cart!
                </Button> :
                < Button type="primary" icon={<PlusOutlined />} size="small"
                  onClick={() => setRulesInWorkloadCart([...rulesInWorkloadCart, record])}>
                  Add to Cart
                </Button>
            }
          </>
        )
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
              onClick={() => editRule(record)}></Button>
            <Popconfirm title="Sure to delete?" onConfirm={() => { deleteRule(record.id) }}>
              <Button type="text" shape="circle" size="small"
                icon={<DeleteFilled />}></Button>
            </Popconfirm>
          </>
        )
      }
    ]
  }

  const defaultCheckedColumns = getRulesColumns().map(c => c.key);
  const [checkedColumns, setCheckedColumns] = useState(
    localStorage.getItem('ruleTableCols') ? JSON.parse(localStorage.getItem('ruleTableCols')) : defaultCheckedColumns
  );
  const columnOptions = getRulesColumns().map(c => {
    return {
      label: c.key,
      value: c.key
    }
  });
  const newRulesColumns = getRulesColumns().map(c => ({
    ...c,
    hidden: !checkedColumns.includes(c.key)
  }));

  useEffect(() => {
    if (selectedFrame) {
      fetchRulesData();
    }
  }, [selectedFrame]);

  return (
    <>
      <CreateOrEditRuleModal rule={rule} open={ruleModalOpen}
        onClose={(refreshData) => {
          if (refreshData) { fetchRulesData(); }
          setRuleModalOpen(false);
        }}
        action={ruleAction} />
      <WorkloadCart open={workloadCartOpen}
        onClose={() => setWorkloadCartOpen(false)} />
      <Card title="Rules"
        extra={
          <Space>
            <Badge count={rulesInWorkloadCart.length}>
              {/* <ShoppingCartOutlined style={{
            fontSize: 24
          }} /> */}
              <Button type="text"
                onClick={() => setWorkloadCartOpen(true)}
                icon={<ShoppingCartOutlined style={{
                  fontSize: 26
                }} />} />
            </Badge>
            <span>
              <Link onClick={() => { setExpandedRowKeys(regularRules.map(r => r.id)) }}>Show</Link>
              <Divider type="vertical" style={{ marginInline: 4 }} />
              <Link onClick={() => { setExpandedRowKeys([]) }}>Hide</Link> Source Code
            </span>
          </Space>
        }
        size="small"
        bordered={false}>
        <Alert style={{ marginBottom: 5 }} message={<Checkbox.Group
          value={checkedColumns}
          options={columnOptions}
          onChange={(value) => {
            setCheckedColumns(value);
          }} />}
          type="info"
          action={
            <Space>
              <Button type="primary" size="small"
                onClick={() => {
                  localStorage.setItem('ruleTableCols', JSON.stringify(checkedColumns));
                }}>
                Save
              </Button>
              <Button size="small" onClick={() => {
                setCheckedColumns(defaultCheckedColumns);
              }}>
                Reset
              </Button>
            </Space>
          }
        />
        <Table columns={newRulesColumns}
          dataSource={selectedFrameObject ? regularRules.filter(rule => {
            return rule.frames_id === selectedFrameObject.id &&
              ((selectedSources && selectedSources.length > 0) ? selectedSources.includes(rule.source_vintage_id) : true) &&
              (rule.rule_name && rule.rule_name.toLowerCase().includes(globalSearchTerm.toLowerCase()) ||
                rule.source_code && rule.source_code.includes(globalSearchTerm))
          }) : []}
          rowKey="id" size="middle"
          className={patchStyles.iconBtnFix}
          expandable={{
            expandedRowKeys: expandedRowKeys,
            expandedRowRender: (record) => (
              <Highlighter
                style={{
                  margin: 0,
                }}
                highlightStyle={{
                  backgroundColor: '#ffc069',
                  padding: 0,
                }}
                searchWords={[globalSearchTerm]}
                autoEscape
                textToHighlight={(record.source_code && typeof record.source_code === "string") ? record.source_code : ''}
              />
            )
          }}
          pagination={{
            // pageSize: 20,
            showSizeChanger: true,
            // pageSizeOptions: ['10', '20', '50', '100']
          }} 
          />
      </Card>
    </>
  )
}
export default RulesList;