import axios from 'axios';
import Cookies from 'js-cookie';
axios.defaults.withCredentials = true;

const convertLocationToProxy = (loc, context) => {
  return '//' + loc.substring(
    loc.indexOf('//') + 2,
    loc.indexOf('/', loc.indexOf('//') + 3)) + context;
}
const API_BASE_URL = convertLocationToProxy(document.location.toString(), '/api');
const TOKEN_BASE_URL = convertLocationToProxy(document.location.toString(), '/token');



const handleErrors = (res) => {
  // UI Errors are actually handled directly by the Loader interceptors (Loader.jsx)
  // But we should still log the error and reject in case it's not visible in the UI
  if (res.data.errorCode) {
    // Log the error for our benefit
    console.error(res.data.errorCode, res.data.errorString);
    return Promise.reject();
  } else {
    // All we have to do here is unwrap the payload and return it (if there are no errors)
    return Promise.resolve(res.data.payload ? res.data.payload : res.data);
  }
}


export default {
  login: async (username, password, frame) => {
    return axios.get(`${API_BASE_URL}/login?frame=${frame}`, { auth: { username: username, password: password } }).then(handleErrors);
  },
  logout: () => {
    return axios.post(`${API_BASE_URL}/token/remove`);
  },
  authLogin: (credentials) => {
    return axios.get(API_BASE_URL + '/user', { headers: { 'Authorization': `bearer ${credentials.token}` } }).then(handleErrors);
  },
  setFrame: (frame) => {
    return axios.get(`${API_BASE_URL}/staff/select_frame?frame=${frame}`);
  },
  getFrames: () => {
    return axios.get(`${API_BASE_URL}/frames`);
  },
  getFrameNames: () => {
    return axios.get(`${API_BASE_URL}/get_frame_name`);
  },
  getRules: () => {
    return axios.get(`${API_BASE_URL}/rules`);
  },
  getRuleByID: (id) => {
    return axios.get(`${API_BASE_URL}/rules/${id}`);
  },
  createRule: (rule) => {
    return axios.post(`${API_BASE_URL}/rules`, rule);
  },
  updateRule: (rule_id, payload) => {
    return axios.patch(`${API_BASE_URL}/rules/${rule_id}/update`, payload);
  },
  deleteRule: (id) => {
    return axios.delete(`${API_BASE_URL}/rules/${id}`);
  },
  // getRuleTestData: (ruleID) => {
  //   return axios.get(`${API_BASE_URL}/testdata/ingest/${ruleID}`);
  // }
  getRuleTestData: (ruleID) => {
    return axios.get(`${API_BASE_URL}/rules/${ruleID}/get_test_data`);
  },
  testRule: (rule_object, testData) => {
    const payload = {
      rule: rule_object,
      test_data: testData
    };
    return axios.post(`${API_BASE_URL}/rules/${rule_object.id}/test_rule`, payload);
  },
  uploadNewTestData: (ruleId, data, fileType) => {
    const payload = { data: data, file_type: fileType };
    return axios.post(`${API_BASE_URL}/rules/${ruleId}/insert_test_data/replace`, payload);
  },
  updateTestData: (ruleId, data, fileType) => {
    const payload = { data: data, file_type: fileType };
    return axios.put(`${API_BASE_URL}/rules/${ruleId}/insert_test_data/update`, payload);
  },
  getWorkloads: () => {
    return axios.get(`${API_BASE_URL}/workloads`);
  },
  createWorkload: (payload) => {
    return axios.post(`${API_BASE_URL}/workloads`, payload);
  },
  deleteWorkload: (id) => {
    return axios.delete(`${API_BASE_URL}/workloads/${id}`);
  },
  getStaff: () => {
    return axios.get(`${API_BASE_URL}/staff`);
  },
  createStaff: (payload) => {
    return axios.post(`${API_BASE_URL}/staff/create`, payload);
  },
  getRoles: () => {
    return axios.get(`${API_BASE_URL}/staff/roles`);
  },
  deleteStaff: (id) => {
    return axios.delete(`${API_BASE_URL}/staff/id`);
  },
  findPartitionInfo: async () => {
    const resp = await axios.get(`${API_BASE_URL}/workloads/find_partition_info`)
    return resp
  },
  createSourceParent: (payload) => {
    return axios.post(`${API_BASE_URL}/source_parent`, payload);
  },
  createSourceParentTable: (payload) => {
    return axios.post(`${API_BASE_URL}/source_parent/create_source_parent_table`, payload);
  },
  editSourceParent: (id, payload) => {
    return axios.patch(`${API_BASE_URL}/source_parent/${id}`, payload);
  },
  deleteSourceParent: (id) => {
    return axios.delete(`${API_BASE_URL}/source_parent/${id}`);
  },
  createSourceVintage: (payload) => {
    return axios.post(`${API_BASE_URL}/source_vintage`, payload);
  },
  editSourceVintage: (id, payload) => {
    return axios.patch(`${API_BASE_URL}/source_vintage/${id}`, payload);
  },
  deleteSourceVintage: (id) => {
    return axios.delete(`${API_BASE_URL}/source_vintage/${id}`);
  },
  getRecordLinkageConfigurations: async (softwareUsed) => {
    return await axios.get(`${API_BASE_URL}/record_linkage/${softwareUsed}/get_configurations`);
  },
  createConfiguration: (payload, softwareUsed) => {
    return axios.post(`${API_BASE_URL}/record_linkage/${softwareUsed}/create_configuration`, payload)
  },
  createFrameLinkage: (payload) => {
    return axios.post(`${API_BASE_URL}/frames/create_linked_frames`, payload)
  },
  addWorkloadToQueue: (id) => {
    return axios.post(`${API_BASE_URL}/frames/add_workload_to_queue`, id)
  }
}