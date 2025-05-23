
import {
  Button, Modal, Form, Input, Select, Switch, Row, Col,
  Segmented, TreeSelect, Cascader, Tooltip
} from 'antd';
const { SHOW_CHILD } = Cascader;

import { useRecoilValue } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';

import Requests from 'src/services/Requests';

const ManageStaffModal = (props) => {
  const frames = useRecoilValue(framesAtom);
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  const [form] = Form.useForm();
  const staffRole = Form.useWatch('role', form);
  const onVisibilityChange = () => {
    if (props.open) {
      if (props.action === 'edit') {
        let tempPermissions = [];
        if (props.staff.staff_role == 'frame-developer') {
          if (props.staff.access_permission) {
            Object.keys(props.staff.access_permission).forEach(frameId => {
              Object.keys(props.staff.access_permission[frameId]).forEach(sourceParentId => {
                props.staff.access_permission[frameId][sourceParentId].forEach(sourceVintageId => {
                  tempPermissions.push([Number(frameId), Number(sourceParentId), sourceVintageId]);
                })
              })
            })
          }
        }
        form.setFieldsValue({
          name: props.staff.staff_name,
          jbondid: props.staff.username,
          role: props.staff.staff_role,
          permissions: tempPermissions
        })
      }
    } else {
      form.resetFields();
    }
  };
  const onFinish = (values) => {
    let payload = {
      staff_name: values.name,
      username: values.jbondid,
      staff_role: values.role
    };

    if (staffRole == 'frame-developer') {
      /**
      access_permission = {        
        "<frame_id>" : {        
          "<source_parent_id>":[<vingage_id>,],           
        }
      }
      */
      const permissionsReformatted = {};
      values.permissions.forEach(p => {
        if (permissionsReformatted[p[0]]) {
          if (permissionsReformatted[p[0]][p[1]]) {
            permissionsReformatted[p[0]][p[1]].push(p[2]);
          } else {
            permissionsReformatted[p[0]][p[1]] = [p[2]];
          }
        } else {
          permissionsReformatted[p[0]] = {};
          permissionsReformatted[p[0]][p[1]] = [p[2]];
        }
      });
      payload.access_permission = permissionsReformatted;
    } else if (staffRole == 'frame-admin') {
      payload.access_permission = {};
      payload.access_permission[frames.find(frame => frame.frame_name.includes(selectedFrame)).id] = {};
    }

    if (props.action === 'create') {
      Requests.createStaff(payload).then(res => {
        console.log(res);
      }).finally(() => {
        props.onClose(true);
      })
    } else if (props.action === 'edit') {
      Requests.updateStaff(props.staff.id, payload).then(res => {
        console.log(res);
      }).finally(() => {
        props.onClose(true);
      })
    }
  };
  const onRoleChange = (value, label, extra) => {
    form.setFieldValue('permissions', []);
  };
  return <Modal
    title="Create or Edit Staff"
    open={props.open}
    onCancel={() => props.onClose(false)}
    afterOpenChange={onVisibilityChange}
    footer={[
      <Button onClick={() => props.onClose(false)} key="cancel">Cancel</Button>,
      <Button form="staffForm" key="submit" htmlType="submit" type="primary">OK</Button>
    ]}>
    <Form layout="vertical" id="staffForm"
      onFinish={onFinish}
      form={form}>
      <Form.Item
        label="Role"
        name="role"
        rules={[{ required: true, message: 'Please select a role' }]}
      >
        <Select placeholder="Select Role"
          options={props.roles.map(r => ({
            value: r.role,
            key: r.role,
            label: r.role
          }))}
          onChange={onRoleChange}
        />
      </Form.Item>
      {
        staffRole == 'frame-developer' &&
        <Form.Item
          label="Permissions"
          name="permissions"
          rules={[
            { required: true, message: "Please choose allowed frames and sources." }
          ]}>
          <Cascader
            showCheckedStrategy={SHOW_CHILD}
            options={frames ? frames.map(frame => {
              return {
                value: frame.id,
                label: `${frame.frame_name} (id: ${frame.id})`,
                children: frame.sources ? frame.sources.map(source => {
                  return {
                    value: source.id,
                    label: `${source.source_name} (id: ${source.id})`,
                    children: source.vintages ? source.vintages.map(vintage => ({
                      value: vintage.id,
                      label: `${vintage.vintage_name} (id: ${vintage.id})`
                    })) : []
                  }
                }) : []
              }
            }) : []}
            placeholder="Allowed frames and sources"
            showSearch={true}
            multiple
            maxTagCount="responsive"
          />
        </Form.Item>
      }
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item
            label="JBondID"
            name="jbondid"
            rules={[{ required: true, message: 'Please enter a JBondID.' }]}>
            <Input placeholder="Enter staff JBondID" />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: 'Please enter a name.' }]}>
            <Input placeholder="Enter staff name" />
          </Form.Item>
        </Col>
      </Row>
    </Form>
  </Modal>
}

export default ManageStaffModal;