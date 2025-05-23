import { useState } from "react";
import {
  Space, Table, Input, Card, Button, Typography, Form, Col, Divider, Row, Collapse,
  Badge, message, Modal, Dropdown, Cascader, theme, Drawer, Select, Checkbox, Tooltip,
  Switch, Steps, Upload, Flex, InputNumber
} from 'antd';
const { Paragraph } = Typography;
const { Dragger } = Upload;
import {
  DeleteFilled, CloseOutlined, PlusOutlined
} from '@ant-design/icons';
import ReactJson from 'react-json-view';
import { useRecoilValue, useRecoilState } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';
import { themeAtom } from 'src/state/theme/themeAtom';
import Requests from 'src/services/Requests';

const { TextArea } = Input;

const RecordLinkageConfigurationFullScreen = (props) => {
  const themePreset = useRecoilValue(themeAtom);
  const { token } = theme.useToken();
  const contentStyle = {
    // lineHeight: '260px',
    // textAlign: 'center',
    color: token.colorTextTertiary,
    backgroundColor: token.colorFillAlter,
    borderRadius: token.borderRadiusLG,
    border: `1px dashed ${token.colorBorder}`,
    marginTop: 16,
    padding: `8px 8px`,
    overflowY: 'auto',
    maxHeight: '70vh'
  };

  const [defaultLayout, setDefaultLayout] = useState(true);
  const [currentStep, setCurrentStep] = useState(0);
  const [form] = Form.useForm();
  const deduplicationMode = Form.useWatch('mode', form);
  const source1 = Form.useWatch('data1SourceParentID', form);
  const source2 = Form.useWatch('data2SourceParentID', form);
  const [activePanels, setActivePanels] = useState([]);
  const [blockInfoExpanded, setBlockInfoExpanded] = useState(false);
  const [variableTypesExpanded, setVariableTypesExpanded] = useState(false);

  const [jsonConfigModalOpen, setJsonConfigModalOpen] = useState(false);
  const [currentPayload, setCurrentPayload] = useState({});

  const frames = useRecoilValue(framesAtom);
  const selectedFrame = useRecoilValue(selectedFrameAtom);
  const [data1Source, setData1Source] = useState('');
  const [data2Source, setData2Source] = useState('');
  const [data2disabled, setData2disabled] = useState(false);
  const fuzzyOptions = [
    { value: 'feb.bag_distance', active: false, label: "Bag Distance", description: "Bag Distance" },
    {
      value: 'feb.charhistogram',
      active: false,
      label: "Character Histogram",
      description: "Cosine similarity of character histograms"
    },
    {
      value: 'feb.editdist',
      active: false,
      label: "Edit (Lev.) Distance",
      description: "Edit-distance (or Levenshtein distance)"
    },
    { value: 'feb.jaro', active: false, label: "Jaro", description: "Jaro Comparator" },
    {
      value: 'feb.winker',
      active: false,
      label: "Jaro-Winkler",
      description: "Winkler modification to Jaro Comparator"
    },
    {
      value: 'feb.lcs2',
      active: false,
      label: "Longest Common Substring (2)",
      description: "(Repeated) longest common substring, improves results for swapped words, min 2 characters"
    },
    {
      value: 'feb.lcs3',
      active: false,
      label: "Longest Common Substring (3)",
      description: "(Repeated) longest common substring, improves results for swapped words, min 3 characters"
    },
    {
      value: 'feb.ontolcs2',
      active: false,
      label: "Ontology-aligned LCS (2)",
      description: "Ontology alignment string comparison based on longest common substring, Hamacher product and Winkler heuristics. (min 2 characters)"
    },
    {
      value: 'feb.ontolcs3',
      active: false,
      label: "Ontology-aligned LCS (3)",
      description: "Ontology alignment string comparison based on longest common substring, Hamacher product and Winkler heuristics. (min 3 characters)"
    },
    { value: 'feb.editex', active: false, label: "Editex", description: "Phonetic aware edit-distance." },
    { value: 'feb.posqgram3', active: false, label: "Positional Qgram (3)", description: "Positional Qgram." },
    { value: 'feb.qgram2', active: false, label: "Qgram (2, Bigram)", description: "Bigram Comparison" },
    {
      value: 'feb.qgram3',
      active: false,
      label: "Qgram (3, Trigram)",
      description: "Qgram-based (min three characters)"
    },
    {
      value: 'feb.seqmatch',
      active: false,
      label: "seqmatch",
      description: "Sequential match from Python's difflib module."
    },
    { value: 'feb.swdist', active: false, label: "Smith-Waterman distance", description: "Smith-Waterman distance." },
    {
      value: 'feb.twoleveljaro',
      active: false,
      label: "Two level Jaro",
      description: "Apply Jaro comparator at word level, with words being compared using a selectable approximate string comparison function"
    },
    {
      value: 'feb.permwinkler',
      active: false,
      label: "Winkler (Permutation)",
      description: "Winkler combined with permutations of words."
    },
    { value: 'feb.sortwinkler', active: false, label: "Winkler (Sorted)", description: "Winkler with sorted words" }
  ]

  const data1OnChange = (value) => {
    const out = frames.find(f => f.frame_name.includes(selectedFrame)).sources.find(s => s.id == value)
    if (out) {
      setData1Source(out)
    }
  }
  const data2OnChange = (value) => {
    const out = frames.find(f => f.frame_name.includes(selectedFrame)).sources.find(s => s.id == value)
    if (out) {
      setData2Source(out)
    }
  }

  const updatehideFuzzyName = (value) => {
    if (value === 'fuzzy') {
      setHideFuzzyName(false)
    } else {
      setHideFuzzyName(true)
    }
  }

  const formatKwargs = (kwarg_info) => {
    var out = {}
    for (const item in kwarg_info) {
      out[kwarg_info[item]['kwargname']] = kwarg_info[item]['kwargvalue']
    }
    return out
  }

  const formatVariableTypes = (variable_types) => {
    //This is a quick and dirty formatter for the variable types. Right now it just does the custom_kwarg conversion, but we can add to it later
    for (const variable in variable_types) {
      if (variable_types[variable]['match_type'][0] == 'custom') {
        //first, most of the keys are fine
        variable_types[variable]['custom_variable_kwargs'] = formatKwargs(variable_types[variable]['kwarg_info'])
      } else {
        variable_types[variable]['custom_variable_kwargs'] = {}
      }
      ///make the filter only just the first entry
      variable_types[variable]['filter_only'] = variable_types[variable]['filter_only'] ? variable_types[variable]['filter_only'][0] : {}
    }
    return variable_types
  }

  const createCustomSelectionStatement = (existingStatement, sourceVintages) => {
    //This function adds restrictions to the custom seleciton statement by the sourceVintages
    const outputStatement = (existingStatement) ? existingStatement : ''
    if (outputStatement == '') {
      ///so in this cases there is not existing statement and we just have one vintage
      return `source_vintage_id in (${sourceVintages.join(',')})`

    } else {
      return outputStatement + ' and ' + `source_vintage_id in (${sourceVintages.join(',')})`

    }
  }

  const formatClericalReviewThreshold = (thresholds, query_logic) => {
    if (thresholds.length > 1) {
      //so if we have more than 1 threshold
      return { 'listed_variable_names': thresholds, 'query_logic': query_logic }
    } else {
      //otherwise, just return
      return thresholds[0]
    }
  }

  const generatePayload = (values) => {
    let data1Source = frames.find(f => f.frame_name.includes(selectedFrame)).sources
      .find(s => s.id == values.data1SourceParentID);
    let data2Source = frames.find(f => f.frame_name.includes(selectedFrame)).sources
      .find(s => s.id == values.data2SourceParentID);

    let payload = {
      frames_id: frames.find(f => f.frame_name.includes(selectedFrame))['id'],
      name: values.name,
      // source_parent_ids: [values.data1SourceParentID, values.data2SourceParentID],
      // source_vintage_ids: [values.data1SourceVintages.map(e => e[0]), values.data2SourceVintages.map(e => e[0])],

      config: {
        CONFIG: {
          /** Batch Info Begin */
          projectPath: values.projectPath ?? '',
          mode: values.mode,
          mode_only: values.mode_only,
          /** Batch Info End */

          /** Data Source Begin */
          data1_name: data1Source.source_name,
          data2_name: data2Source.source_name,
          data1_source: data1Source.id,
          data2_source: data2Source.id,
          data1_vintages: values.data1SourceVintages,
          data2_vintages: values.data2SourceVintages,
          data1_schema: values.data1Schema ?? 'frame_sources',
          data2_schema: values.data2Schema ?? 'frame_sources',
          data1CustomSelectionStatement: values.data1CustomSelectionStatement ?? '',
          data2CustomSelectionStatement: values.data2CustomSelectionStatement ?? '',
          /** Data Source End */

          /** Model Outputs Start */
          prediction: values.prediction,
          match_threshold: values.match_threshold,
          scoring_criteria: values.scoring_criteria,
          matched_pairs_table_name: values.matched_pairs_table_name,

          clerical_review_candidates: values.clerical_review_candidates,
          clerical_review_candidates_table_name: values.clerical_review_candidates_table_name,
          clerical_review_threshold: {
            query_logic: values.query_logic,
            listed_variable_names: values.clerical_review_thresholds.map(threshold => ({
              value: threshold.value,
              variable: threshold.variable_name
            }))
          },
          /** Model Outputs End */

          /** The Model Start */
          use_mamba_models: values.use_mamba_models,
          saved_model: values.saved_model,
          use_ada: values.use_ada,
          use_rf: values.use_rf,
          use_logit: values.use_logit,
          feature_elimination_mode: values.feature_elimination_mode,
          training_data_name: values.training_data_name,
          saved_model_target: values.saved_model_target,
          used_fuzzy_metrics: values.used_fuzzy_metrics,
          /** The Model End */

          // custom_selection_statement: {
          //   [data1_name]: createCustomSelectionStatement(values.data1CustomSelectionStatement, values.data1SourceVintages),
          //   [data2_name]: createCustomSelectionStatement(values.data2CustomSelectionStatement, values.data2SourceVintages)
          // },
          // mode: (data2disabled) ? 'deduplication' : false,
          // use_variable_filter: 'False', // deprecating this because they can use the filter only entry more easily.
          // variable_filter_info: {},

          /** Debugging Blocks Start */
          debug_blocks: values.debug_blocks.map(block => ({
            block_order: block.blockOrder,
            block_variable_information: block.blockVariableInformation.map(info => ({
              variable: info.variableName,
              value: info.value
            }))
          }))

          /** Debugging Blocks End */
        },
        block_names: values.block_names.map(block => {
          const blockJSON = {
            order: block.order,
            block_name: block.block_name,
          };
          blockJSON[data1Source.source_name] = block.data1BlockVar;
          blockJSON[data2Source.source_name] = block.data2BlockVar;
          if (block.variable_filter_info && block.variable_filter_info.length > 0) {
            blockJSON.variable_filter_info = {};
            blockJSON.variable_filter_info[data1Source.source_name] = block.variable_filter_info[0].data1VariableFilter;
            blockJSON.variable_filter_info[data2Source.source_name] = block.variable_filter_info[0].value;
            blockJSON.variable_filter_info.match_type = block.variable_filter_info[0].match_type;
            if (block.variable_filter_info[0].fuzzy_name) blockJSON.variable_filter_info.fuzzy_name = block.variable_filter_info[0].fuzzy_name;
            if (block.variable_filter_info[0].test) blockJSON.variable_filter_info.test = block.variable_filter_info[0].test;
            if (block.variable_filter_info[0].filter_value) blockJSON.variable_filter_info.fuzzy_name = block.variable_filter_info[0].filter_value;
          }
          return blockJSON;
        }),
        var_types: values.variable_types.map(type => {
          const typeJSON = {
            variable_name: type.variable_name,
            custom_variable_name: type.custom_variable_name,
            match_type: type.match_type
          };
          typeJSON[data1Source.source_name] = type.data1TypeVar;
          typeJSON[data2Source.source_name] = type.data2TypeVar;
          if (type.custom_kwarg_args && type.custom_kwarg_args.length > 0) {
            typeJSON.custom_variable_kwargs = {};
            type.custom_kwarg_args.forEach(arg => typeJSON.custom_variable_kwargs[arg.kwargname] = arg.kwargvalue)
          }
          if (type.filter_only && type.filter_only.length > 0) {
            typeJSON.filter_only = {};
            typeJSON.filter_only.test = type.filter_only[0].test;
            typeJSON.filter_only.value = type.filter_only[0].value;
          }
          return typeJSON;
        })
      }
    };

    return payload;
  }
  const createConfiguration = (values) => {
    console.log('form values', values);
    console.log('form.values.clerical_review_thresholds', values.clerical_review_thresholds);

    const payload = generatePayload(values);

    Requests.createConfiguration(payload, 'mamba').then(res => {
      message.info(`Configuration has been saved!`);
    }).finally(() => {
      props.onClose(true);
    })
  }
  const onVisibilityChange = () => {
    if (props.open) {
      if (props.configuration && props.configuration.config) {
        const dataSource1Name = (props.configuration.config.CONFIG && props.configuration.config.CONFIG.data1_name) ? props.configuration.config.CONFIG.data1_name : null;
        const dataSource2Name = (props.configuration.config.CONFIG && props.configuration.config.CONFIG.data2_name) ? props.configuration.config.CONFIG.data2_name : null;

        setActivePanels((props.configuration.config.CONFIG &&
          props.configuration.config.CONFIG.data1_source &&
          props.configuration.config.CONFIG.data2_source) ?
          ['batchInformation', 'dataSources',
            'blockingAndVariableInformation', 'modelOutputs', 'model',
            'debugBlocks'] :
          ['batchInformation', 'dataSources']
        )

        form.setFieldsValue({
          /** Batch Info Begin */
          name: props.configuration.name ?? '',
          projectPath: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.projectPath) ?
            props.configuration.config.CONFIG.projectPath : '',
          mode: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.mode) ? true : false,
          mode_only: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.mode_only) ? true : false,
          /** Batch Info End */

          /** Data Source Begin */
          data1SourceParentID: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.data1_source) ? props.configuration.config.CONFIG.data1_source : null,
          data1SourceVintages: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.data1_vintages) ? props.configuration.config.CONFIG.data1_vintages : [],
          data1Schema: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.data1_schema) ? props.configuration.config.CONFIG.data1_schema : '',
          data1CustomSelectionStatement: (props.configuration.config.CONFIG &&
            props.configuration.config.CONFIG.data1_name &&
            props.configuration.config.CONFIG.custom_selection_statement) ? props.configuration.config.CONFIG.custom_selection_statement[props.configuration.config.CONFIG.data1_name] : '',
          data2SourceParentID: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.data2_source) ? props.configuration.config.CONFIG.data2_source : null,
          data2SourceVintages: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.data2_vintages) ? props.configuration.config.CONFIG.data2_vintages : [],
          data2Schema: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.data2_schema) ? props.configuration.config.CONFIG.data2_schema : '',
          data2CustomSelectionStatement: (props.configuration.config.CONFIG &&
            props.configuration.config.CONFIG.data2_name &&
            props.configuration.config.CONFIG.custom_selection_statement) ? props.configuration.config.CONFIG.custom_selection_statement[props.configuration.config.CONFIG.data2_name] : '',
          /** Data Source End */

          /** Blocking and Variable Information Start */
          block_names: props.configuration.config.block_names ? props.configuration.config.block_names.map(block => ({
            order: block.order,
            block_name: block.block_name,
            data1BlockVar: dataSource1Name ? block[dataSource1Name] : '',
            data2BlockVar: dataSource2Name ? block[dataSource2Name] : '',
            variable_filter_info: block.variable_filter_info ? [{
              data1VariableFilter: dataSource1Name ? block.variable_filter_info[dataSource1Name] : '',
              value: dataSource2Name ? block.variable_filter_info[dataSource2Name] : '',
              match_type: block.variable_filter_info.match_type ?? '',
              fuzzy_name: block.variable_filter_info.fuzzy_name ?? '',
              test: block.variable_filter_info.test ?? '',
              filter_value: block.variable_filter_info.filter_value ?? ''
            }] : []
          })) : [],

          variable_types: props.configuration.config.var_types ? props.configuration.config.var_types.map(type => ({
            variable_name: type.variable_name,
            data1TypeVar: dataSource1Name ? type[dataSource1Name] : '',
            data2TypeVar: dataSource2Name ? type[dataSource2Name] : '',
            match_type: type.match_type ?? '',
            custom_variable_name: type.custom_variable_name ?? '',
            custom_kwarg_args: type.custom_variable_kwargs ? Object.keys(type.custom_variable_kwargs).map(argKey => ({
              kwargname: argKey,
              kwargvalue: type.custom_variable_kwargs[argKey]
            })) : [],
            filter_only: type.filter_only ? Object.keys(type.filter_only).map(filterKey => ({
              test: filterKey,
              value: type.filter_only[filterKey]
            })) : []
          })) : [],
          /** Blocking and Variable Information End */

          /** Model Outputs Start */
          prediction: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.prediction) ? true : false,
          match_threshold: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.match_threshold) ? props.configuration.config.CONFIG.match_threshold : '',
          scoring_criteria: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.scoringcriteria) ? props.configuration.config.CONFIG.scoring_criteria : '',
          matched_pairs_table_name: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.matched_pairs_table_name) ? props.configuration.config.CONFIG.matched_pairs_table_name : '',

          clerical_review_candidates: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.clerical_review_candidates) ? true : false,
          clerical_review_candidates_table_name: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.clerical_review_candidates_table_name) ? props.configuration.config.CONFIG.clerical_review_candidates_table_name : '',
          clerical_review_thresholds: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.clerical_review_threshold && props.configuration.config.CONFIG.clerical_review_threshold.listed_variable_names) ?
            props.configuration.config.CONFIG.clerical_review_threshold.listed_variable_names.map(name => ({
              variable_name: name.variable,
              value: name.value
            })) : [],
          query_logic: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.clerical_review_threshold) ? props.configuration.config.CONFIG.clerical_review_threshold.query_logic : '',
          /** Model Outputs End */

          /** The Model Start */
          use_mamba_models: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.use_mamba_models) ? true : false,
          saved_model: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.saved_model) ? props.configuration.config.CONFIG.saved_model : '',
          use_ada: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.use_ada) ? true : false,
          use_rf: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.use_rf) ? true : false,
          use_logit: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.use_logit) ? true : false,
          feature_elimination_mode: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.feature_elimination_mode) ? true : false,
          training_data_name: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.training_data_name) ? props.configuration.config.CONFIG.training_data_name : '',
          saved_model_target: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.saved_model_target) ? props.configuration.config.CONFIG.saved_model_target : '',
          used_fuzzy_metrics: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.used_fuzzy_metrics) ? props.configuration.config.CONFIG.used_fuzzy_metrics : [],
          /** The Model End */

          /** Debugging Blocks Start */
          debug_blocks: (props.configuration.config.CONFIG && props.configuration.config.CONFIG.debug_blocks) ?
            props.configuration.config.CONFIG.debug_blocks.map(debugBlock => ({
              blockOrder: debugBlock.block_order ?? '',
              blockVariableInformation: debugBlock.block_variable_information ? debugBlock.block_variable_information.map(info => ({
                variableName: info.variable,
                value: info.value
              })) : []
            })) : []
          /** Debugging Blocks End */
        })
      } else {
        setActivePanels(['batchInformation', 'dataSources']);
      }
    } else {
      console.log('reset form');
      form.resetFields();
      setActivePanels([]);
    }
  };

  const batchInformationFields = <>
    <Row gutter={8}>
      <Col span={12}>
        <Form.Item
          name="name"
          label="Configuration Name"
          tooltip="A name for your configuration."
        >
          <Input placeholder="Enter a configuration name" />
        </Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item
          name="projectPath"
          label="Project sub-folder"
          tooltip="What is the name of the file where project files (e.g. models, custom_scoring_functions.py) are stored?"
        >
          <Input placeholder="Enter a project sub-folder" />
        </Form.Item>
      </Col>
      <Col span={24}>
        <Form.Item
          name="mode" valuePropName="checked" layout="horizontal"
          label="Deduplication Mode"
          tooltip="Are you linking two datasets or de-duplicating a single dataset?"
          style={{ marginBottom: 0 }}
        >
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
        <Form.Item
          name="mode_only" valuePropName="checked" layout="horizontal"
          label="Model Only?"
          tooltip="Are you just generating a model and not attempting a larger linkage?"
          style={{ marginBottom: 0 }}
        >
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
      </Col>
    </Row>
  </>;
  const dataSourcesFields = <>
    <Typography.Title level={5}>
      Data 1(The first data source)
    </Typography.Title>
    <Row gutter={8}>
      <Col span={6}>
        <Form.Item
          label="Data 1 Source"
          name="data1SourceParentID"
          tooltip="The source_name of the first dataset you want to link"
          rules={[
            { required: true, message: "Please choose the source for 'Data 1' in your linkage." },
          ]}>
          <Select
            options={(frames && selectedFrame) ? frames.find(f => f.frame_name.includes(selectedFrame)).sources.map(source => {
              return {
                value: source.id,
                label: source.source_name
              }
            }) : []}
            placeholder="Please choose a source"
            showSearch={true}
            onChange={data1OnChange}
          />
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item
          label="Source Vintages"
          name="data1SourceVintages"
          tooltip={`Select all vintages that you want to link
            from ${data1Source['source_name']}`}
          rules={[
            {
              required: true,
              message: "Please choose the vintages you wish to link for ".concat(data1Source['source_name'])
            },
          ]}>
          <Cascader
            options={(data1Source) ? data1Source['vintages'].map(vintage => {
              return {
                value: vintage.id,
                label: vintage.vintage_year
              }
            }) : []}
            placeholder={"Please choose the vintages you wish to link for ".concat(data1Source['source_name'])}
            showSearch={true}
            multiple
          />
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item
          name="data1Schema"
          label={`${data1Source['source_name']} schema`}
          tooltip={`What Database Schema does ${data2Source['source_name']} live on ?`}
        >
          <Input placeholder={"default: frame_sources"} />
        </Form.Item>
      </Col>
      <Col span={6}>
        <Form.Item
          name="data1CustomSelectionStatement"
          label="Custom Selection Statement"
          tooltip={`Other than vintages, are there any other restrictions for source ${data1Source['source_name']}`}
        >
          <Input placeholder={""} />
        </Form.Item>
      </Col>
    </Row>
    {
      !deduplicationMode && <>
        <Typography.Title level={5}>
          Data 2 (The second data source)
        </Typography.Title>
        <Row gutter={8}>
          <Col span={6}>
            <Form.Item
              label="Data 2 Source"
              name="data2SourceParentID"
              rules={[
                { required: true, message: "Please choose the source for 'Data 2' in your linkage." },
              ]}>
              <Select
                options={(frames && selectedFrame) ? frames.find(f => f.frame_name.includes(selectedFrame)).sources.map(source => {
                  return {
                    value: source.id,
                    label: source.source_name
                  }
                }) : []}
                placeholder="Please choose a source"
                showSearch={true}
                onChange={data2OnChange}
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item
              label="Source Vintages"
              name="data2SourceVintages"
              rules={[
                {
                  required: true,
                  message: "Please choose the vintages you wish to link for ".concat(data2Source['source_name'])
                },
              ]}>
              <Cascader
                options={(data2Source['vintages']) ? data2Source['vintages'].map(vintage => {
                  return {
                    value: vintage.id,
                    label: vintage.vintage_year
                  }
                }) : []}
                placeholder={"Please choose the vintages you wish to link for ".concat(data2Source['source_name'])}
                showSearch={true}
                multiple
              />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item
              name="data2Schema"
              label={`${data2Source['source_name']} schema`}
              tooltip={`What Database Schema does ${data2Source['source_name']} live on ?`}
            >
              <Input placeholder={"default: frame_sources"} />
            </Form.Item>
          </Col>
          <Col span={6}>
            <Form.Item
              name="data2CustomSelectionStatement"
              label="Custom Selection Statement"
              tooltip={`Other than vintages, are there any other restrictions for source ${data2Source['source_name']}`}
            >
              <Input placeholder={""} />
            </Form.Item>
          </Col>
        </Row>
      </>
    }
  </>;
  const blockingAndVariableInformationFields = <>
    <Typography.Title level={5}>
      Block Information <Switch value={blockInfoExpanded}
        onChange={() => setBlockInfoExpanded(!blockInfoExpanded)}
        checkedChildren="Expanded View" unCheckedChildren="Collapsed View" />
    </Typography.Title>
    <Form.List name="block_names">
      {(fields, { add, remove }) => (
        <Flex wrap gap="small">
          {fields.map((field) => (
            <Card
              size="small"
              style={blockInfoExpanded ? { width: 600 } : {}}
              key={field.key}
              extra={
                <CloseOutlined
                  onClick={() => {
                    remove(field.name);
                  }}
                />
              }
            >
              {
                blockInfoExpanded ? <>
                  <Row gutter={8}>
                    <Col span={12}>
                      <Form.Item
                        label="Order"
                        name={[field.name, 'order']}>
                        <InputNumber />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="Block Name"
                        name={[field.name, 'block_name']}>
                        <Input />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={8}>
                    <Col span={12}>
                      <Form.Item
                        label={`${data1Source['source_name']} variable(s)`}
                        name={[field.name, 'data1BlockVar']}
                        tooltip='comma and space-separated variables used to construct this block.'>
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label={`${data2Source['source_name']} variable(s)`}
                        name={[field.name, 'data2BlockVar']}
                        tooltip='comma and space-separated variables used to construct this block.'>
                        <Input disabled={data2disabled} />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.List
                    name={[field.name, 'variable_filter_info']}>
                    {(subFields, subOpt) => (
                      <div style={{ maxHeight: 300, overflow: 'auto', paddingRight: 10 }}>
                        {subFields.map((subField) => (
                          <Space key={subField.key}>
                            <Form.Item
                              label={`${data1Source['source_name']}`}
                              name={[subField.name, 'data1VariableFilter']}>
                              <Input />
                            </Form.Item>
                            <Form.Item
                              label={`${data2Source['source_name']}`}
                              name={[subField.name, 'value']}>
                              <Input />
                            </Form.Item>
                            <Form.Item
                              label="Match Type"
                              name={[subField.name, 'match_type']}
                            >
                              <Select
                                options={[{ value: 'fuzzy', label: 'Fuzzy' },
                                { value: 'num_distance', label: 'Numeric Distance' },
                                { value: 'exact', label: 'Exact' },
                                { value: 'soundex', label: 'Soundex' },
                                { value: 'nysiis', label: 'NYSIIS' },
                                { value: 'geo_distance', label: 'Geographic Distance' },
                                { value: 'date', label: 'Date' },
                                { value: 'custom', label: 'Custom' }]}
                                showSearch={true}
                              />
                            </Form.Item>
                            <Form.Item
                              label="Fuzzy Name"
                              name={[subField.name, 'fuzzy_name']}>
                              <Input
                                placeholder='Only available when Match Type = Fuzzy' />
                            </Form.Item>
                            <Form.Item
                              label="Test"
                              name={[subField.name, 'test']}>
                              <Select
                                // options={[{ value: '==', label: 'Equals' },
                                // { value: '!=', label: 'Does not equal' },
                                // { value: '>', label: 'Greater Than' },
                                // {
                                //   value: '>=',
                                //   label: 'Greater Than or Equal to'
                                // },
                                // { value: '<', label: 'Less Than' },
                                // {
                                //   value: '<=',
                                //   label: 'Less Than or Equal to'
                                // },
                                // { value: 'custom', label: 'Custom' }]}
                                options={[
                                  { value: '==', label: '==' },
                                  { value: '!=', label: '!=' },
                                  { value: '>', label: '>' },
                                  { value: '>=', label: '>=' },
                                  { value: '<', label: '<' },
                                  { value: '<=', label: '<=' },
                                  { value: 'custom', label: 'Custom' }
                                ]}
                              />
                            </Form.Item>
                            <Form.Item
                              label="Filter Value"
                              name={[subField.name, 'filter_value']}>
                              <Input />
                            </Form.Item>
                            <CloseOutlined
                              onClick={() => {
                                subOpt.remove(subField.name);
                              }} />
                          </Space>
                        ))}
                        <Button type="dashed" onClick={() => subOpt.add()} block disabled={subFields.length > 0}>
                          + Add Variable Filter Information
                        </Button>
                      </div>
                    )}
                  </Form.List>
                </> : <>
                  <Form.Item
                    label="Block Name"
                    name={[field.name, 'block_name']}>
                    <Input />
                  </Form.Item>
                </>
              }

            </Card>
          ))}
          <span onClick={() => add()}>
            <Dragger
              openFileDialogOnClick={false}
              onDrop={(e) => {
                e.preventDefault();
              }}>

              <p className="ant-upload-drag-icon">
                <PlusOutlined />
              </p>
              <p className="ant-upload-text">
                Add Blocking Level
              </p>
              <p className="ant-upload-hint">
                Enter the blocks you wish to run.
              </p>
            </Dragger>
          </span>
        </Flex>
      )}
    </Form.List>
    <Typography.Title level={5}>
      Variable Types <Switch value={variableTypesExpanded}
        onChange={() => setVariableTypesExpanded(!variableTypesExpanded)}
        checkedChildren="Expanded View" unCheckedChildren="Collapsed View" />
    </Typography.Title>
    <Form.List name="variable_types">
      {(fields, { add, remove }) => (
        <Flex wrap gap="small">
          {fields.map((field) => (
            <Card
              size="small"
              style={variableTypesExpanded ? { width: 600 } : {}}
              key={field.key}
              extra={
                <CloseOutlined
                  onClick={() => {
                    remove(field.name);
                  }}
                />
              }
            >
              {
                variableTypesExpanded ? <>
                  <Row gutter={8}>
                    <Col span={8}>
                      <Form.Item
                        label="Variable Name"
                        name={[field.name, 'variable_name']}>
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        label={`${data1Source['source_name']} variable`}
                        name={[field.name, 'data1TypeVar']}
                        tooltip={`Variable (field) name used to construct this variable in ${data1Source['source_name']}`}>
                        <Input />
                      </Form.Item>
                    </Col>
                    <Col span={8}>
                      <Form.Item
                        label={`${data2Source['source_name']} variable`}
                        name={[field.name, 'data2TypeVar']}
                        tooltip={`Variable (field) name used to construct this variable in ${data2Source['source_name']}`}>
                        <Input />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={8}>
                    <Col span={12}>
                      <Form.Item
                        label="Match Type"
                        name={[field.name, 'match_type']}
                        tooltip={`What type of match (see Readme) is used?`}>
                        <Cascader
                          options={[{ value: 'fuzzy', label: 'Fuzzy' },
                          { value: 'num_distance', label: 'Numeric Distance' },
                          { value: 'exact', label: 'Exact' },
                          { value: 'soundex', label: 'Soundex' },
                          { value: 'nysiis', label: 'NYSIIS' },
                          { value: 'geo_distance', label: 'Geographic Distance' },
                          { value: 'date', label: 'Date' },
                          { value: 'custom', label: 'Custom' }]}
                          showSearch={true}
                        />
                      </Form.Item>
                    </Col>
                    <Col span={12}>
                      <Form.Item
                        label="Custom Variable Name"
                        name={[field.name, 'custom_variable_name']}
                        tooltip={`If using a custom variable, enter its name here`}>
                        <Input />
                      </Form.Item>
                    </Col>
                  </Row>
                  <Form.List
                    name={[field.name, 'custom_kwarg_args']}>
                    {(subFields, subOpt) => (
                      <div style={{ overflow: 'auto', marginBottom: 5 }}>
                        <Space style={{ marginBottom: 2 }}>
                          {subFields.map((subField) => (
                            <Card
                              style={{ width: 200 }}
                              size="small"
                              key={subField.key}
                              extra={
                                <CloseOutlined
                                  onClick={() => {
                                    subOpt.remove(subField.name);
                                  }}
                                />
                              }
                            >
                              <Form.Item
                                label={`Keyword Argument Name`}
                                name={[subField.name, 'kwargname']}>
                                <Input />
                              </Form.Item>
                              <Form.Item
                                label={`Keyword Argument Value`}
                                name={[subField.name, 'kwargvalue']}>
                                <Input />
                              </Form.Item>
                            </Card>
                          ))}
                          <span onClick={() => subOpt.add()}>
                            <Dragger
                              style={{ width: 200 }}
                              openFileDialogOnClick={false}>
                              <p className="ant-upload-drag-icon">
                                <PlusOutlined />
                              </p>
                              <p className="ant-upload-text">
                                Add Custom Variable Kwargs
                              </p>
                            </Dragger>
                          </span>
                        </Space>
                      </div>
                    )}
                  </Form.List>
                  <Form.List
                    name={[field.name, 'filter_only']}>
                    {(subFields, subOpt) => (
                      <div style={{ overflow: 'auto' }}>
                        <Space style={{ marginBottom: 10 }}>
                          {subFields.map((subField) => (
                            <Card
                              style={{ width: 200 }}
                              size="small"
                              key={subField.key}
                              extra={
                                <CloseOutlined
                                  onClick={() => {
                                    subOpt.remove(subField.name);
                                  }}
                                />
                              }
                            >
                              <Form.Item
                                label={`Filter Test`}
                                tooltip={'What test are you filtering with?'}
                                name={[subField.name, 'test']}>
                                <Cascader
                                  options={[{ value: '==', label: 'Equals' },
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
                                  },
                                  { value: 'custom', label: 'Custom' }]}
                                  showSearch={true}
                                />
                              </Form.Item>
                              <Form.Item
                                label={`Value`}
                                tooltip={'Enter the value you want to test on'}
                                name={[subField.name, 'value']}>
                                <Input placeholder="" />
                              </Form.Item>
                            </Card>
                          ))}
                          <span onClick={() => subOpt.add()}>
                            <Dragger
                              style={{ width: 200 }}
                              openFileDialogOnClick={false}>
                              <p className="ant-upload-drag-icon">
                                <PlusOutlined />
                              </p>
                              <p className="ant-upload-text">
                                Click to Make This Variable A Filter
                              </p>
                            </Dragger>
                          </span>
                        </Space>
                      </div>
                    )}
                  </Form.List>
                </> : <>
                  <Form.Item
                    label="Variable Name"
                    name={[field.name, 'variable_name']}>
                    <Input />
                  </Form.Item>
                </>
              }

            </Card>
          ))}
          <span onClick={() => add()}>
            <Dragger
              openFileDialogOnClick={false}
              onDrop={(e) => {
                e.preventDefault();
              }}>

              <p className="ant-upload-drag-icon">
                <PlusOutlined />
              </p>
              <p className="ant-upload-text">
                Add Variable Type
              </p>
              <p className="ant-upload-hint" style={{ width: 300 }}>
                Enter the independent variables (features) that
                will determine if a pair of records are a match.
              </p>
            </Dragger>
          </span>
        </Flex>
      )}
    </Form.List>
  </>;
  const modelOutputsFields = <>
    <Typography.Title level={5}>
      Predictions
    </Typography.Title>
    <Row gutter={8}>
      <Col span={3}>
        <Form.Item
          name="prediction"
          label="Generate?"
          tooltip="Do you want to generate predicted linkages using a model?"
        >
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
      </Col>
      <Col span={7}>
        <Form.Item
          name="match_threshold"
          label="Match Threshold"
          tooltip="What is the match threshold you want to apply to your model?"
        >
          <InputNumber />
        </Form.Item>
      </Col>
      <Col span={7}>
        <Form.Item
          name="scoring_criteria"
          label="Scoring Criteria"
          tooltip="What scoring criteria are you applying to the model?"
        >
          <Input />
        </Form.Item>
      </Col>
      <Col span={7}>
        <Form.Item
          name="matched_pairs_table_name"
          label="Matched Pairs Table Name"
          tooltip="What is the name of the matched pairs table you want to push linkages to?"
        >
          <Input />
        </Form.Item>
      </Col>
    </Row>
    <Typography.Title level={5}>
      Clerical Review Candidates
    </Typography.Title>
    <Row gutter={8}>
      <Col span={3}>
        <Form.Item
          name="clerical_review_candidates"
          label="Generate?"
          tooltip="Do you want to generate clerical review candidates?"
        >
          <Switch checkedChildren="Yes" unCheckedChildren="No" />
        </Form.Item>
      </Col>
      <Col span={7}>
        <Form.Item
          name="clerical_review_candidates_table_name"
          label="Clerical Review Candidates Table Name"
          tooltip="What is the name of the clerical review candidates table you want to push candidate pairs to?"
        >
          <Input />
        </Form.Item>
      </Col>
      <Col span={7}>
        <Form.Item
          label="Clerical Review Thresholds">
          <Form.List name='clerical_review_thresholds'>
            {(subFields, subOpt) => (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                rowGap: 8
              }}>
                {subFields.map((subField) => (
                  <Space key={subField.key}>
                    <Form.Item
                      label={`Variable Name`}
                      name={[subField.name, 'variable_name']}>
                      <Input placeholder="" />
                    </Form.Item>
                    <Form.Item
                      label={`Value`}
                      name={[subField.name, 'value']}>
                      <Input placeholder="" />
                    </Form.Item>
                    <CloseOutlined
                      onClick={() => {
                        subOpt.remove(subField.name);
                      }}
                    />
                  </Space>
                ))}
                <Button type="dashed" onClick={() => subOpt.add()} block>
                  + Add Clerical Review Threshold
                </Button>
              </div>
            )}
          </Form.List>
        </Form.Item>
      </Col>
      <Col span={7}>
        <Form.Item
          label="Query Logic"
          name='query_logic'
          tooltip="If using multiple thresholds, what is the logic to include candidates?">
          <Cascader
            options={[
              { value: 'and', label: 'And' },
              { value: 'or', label: 'Or' }]}
            showSearch={true}
          />
        </Form.Item>
      </Col>
    </Row>
  </>;
  const modelFields = <>
    <Row gutter={8}>
      <Col span={24}>
        <Space align="start" size="large">
          <Form.Item
            name="use_mamba_models"
            label="Use Built-In MAMBA models?"
            tooltip="Do you want to use built-in MAMBA models (Random Forest, Adaboost, Logit?"
          >
            <Switch checkedChildren="Yes" unCheckedChildren="No" />
          </Form.Item>
          <span>OR</span>
          <Form.Item
            name="saved_model"
            label="Used Saved Model?"
            tooltip="The name (including .joblib ending) of a pre-made model you wish to use."
          >
            <Input placeholder="Model name" />
          </Form.Item>
        </Space>
      </Col>
    </Row>
    <Card style={{ marginBottom: 10 }}>
      <Row gutter={8}>
        <Col span={24}>
          <Space size="large">
            <Form.Item
              name="use_ada" valuePropName="checked" layout="horizontal"
              label={"Fit an AdaBoost Model?"}
              tooltip="Do you want MAMBA to try to fit an AdaBoosted Tree Algorithm?"
            >
              <Switch checkedChildren="Yes" unCheckedChildren="No" />
            </Form.Item>
            <Form.Item
              name="use_rf" valuePropName="checked" layout="horizontal"
              label={"Fit a Random Forest Model?"}
              tooltip="Do you want MAMBA to try to fit Random Forest model?"
            >
              <Switch checkedChildren="Yes" unCheckedChildren="No" />
            </Form.Item>
            <Form.Item
              name="use_logit" valuePropName="checked" layout="horizontal"
              label={"Fit a Logistic Regression?"}
              tooltip="Do you want MAMBA to try to fit Logistic Regression model?"
            >
              <Switch checkedChildren="Yes" unCheckedChildren="No" />
            </Form.Item>
            <Form.Item
              name="feature_elimination_mode" valuePropName="checked" layout="horizontal"
              label={"Feature Elimination Mode?"}
              tooltip="In feature elimination mode, MAMBA attempts to find the minimum number of features that attain the maximized fit.  This is more computationally expensive to build the model but results in much faster matching later. So it's vegetables...but for record linkage."
            >
              <Switch checkedChildren="Yes" unCheckedChildren="No" />
            </Form.Item>
          </Space>
        </Col>
        <Col span={12}>
          {/*More Model Configurations: Training Data*/}
          <Form.Item
            name="training_data_name"
            label="Training Data File"
            tooltip="The name of the file that contains the training data for the model."
          >
            <Input />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item
            name="saved_model_target"
            label="Saved Model Name?"
            tooltip="The name of the file you want to give your newly created model."
          >
            <Input />
          </Form.Item>
        </Col>
      </Row>
    </Card>
    {/*More Model Configurations: Fuzzy Metrics*/}
    <Row>
      <Col span={24}>
        <Form.Item
          label="Fuzzy Variables Used"
          name="used_fuzzy_metrics"
          valuePropName="checked">
          <Checkbox.Group
            options={fuzzyOptions}
          />
        </Form.Item>
      </Col>
    </Row>
  </>;
  const debugBlocksFields = <>
    <Form.List name="debug_blocks">
      {(fields, { add, remove }) => (
        <Flex wrap gap="small">
          {fields.map((field) => (
            <Card
              size="small"
              style={{ width: 600 }}
              title={`Order ${field.name + 1}`}
              key={field.key}
              extra={
                <CloseOutlined
                  onClick={() => {
                    remove(field.name);
                  }}
                />
              }
            >
              {/* Nest Form.List for the block level information */}
              <Form.Item
                name={[field.name, 'blockOrder']}
                label="Block Order"
                tooltip="The block order of the debug block."
              >
                <Input />
              </Form.Item>
              <Form.List
                name={[field.name, "blockVariableInformation"]}>
                {(subFields, subOpt) => (
                  <div style={{ overflow: 'auto' }}>
                    <Space style={{ marginBottom: 10 }}>
                      {subFields.map((subField) => (
                        <Card
                          style={{ width: 200 }}
                          size="small"
                          title={`Variable ${subField.name + 1}`}
                          key={subField.key}
                          extra={
                            <CloseOutlined
                              onClick={() => {
                                subOpt.remove(subField.name);
                              }}
                            />
                          }
                        >
                          <Form.Item
                            name={[subField.name, 'variableName']}
                            label="Variable Name"
                            tooltip="The name of the Variable."
                          >
                            <Input />
                          </Form.Item>
                          <Form.Item
                            name={[subField.name, 'value']}
                            label="Value"
                            tooltip="The value."
                          >
                            <Input />
                          </Form.Item>
                        </Card>
                      ))}
                      <span onClick={() => subOpt.add()}>
                        <Dragger
                          style={{ width: 200 }}
                          openFileDialogOnClick={false}>
                          <p className="ant-upload-drag-icon">
                            <PlusOutlined />
                          </p>
                          <p className="ant-upload-text">
                            Add Block Selection Variable
                          </p>
                        </Dragger>
                      </span>
                    </Space>
                  </div>
                )}
              </Form.List>
            </Card>
          ))}

          <span onClick={() => add()}>
            <Dragger
              openFileDialogOnClick={false}
              onDrop={(e) => {
                console.log('Dropped files');
                e.preventDefault();
              }}>

              <p className="ant-upload-drag-icon">
                <PlusOutlined />
              </p>
              <p className="ant-upload-text">
                Add a Debugging Block
              </p>
              <p className="ant-upload-hint">
                A particular block used to limit your configuration for testing.
              </p>
            </Dragger>
          </span>
        </Flex>
      )}
    </Form.List>
  </>;
  return (
    <Drawer
      styles={{ wrapper: { height: '100vh' } }}
      afterOpenChange={onVisibilityChange}
      title={<>Record Linkage Creation Tab <Tooltip title="Choose the layout to view the form">
        <Switch checked={defaultLayout} onChange={() => setDefaultLayout(!defaultLayout)}
          checkedChildren="Accordion" unCheckedChildren="Step" />
      </Tooltip></>}
      open={props.open}
      onClose={() => props.onClose(false)}
      placement="bottom"
      footer={[
        <Button onClick={() => props.onClose(false)} key="cancel" style={{ marginRight: 5 }}>Cancel</Button>,
        <Button form="configurationForm" key="submit" htmlType="submit" type="primary">OK</Button>
      ]}
      extra={
        <Button onClick={() => {
          if (source1 && source2) {
            setCurrentPayload(generatePayload(form.getFieldsValue(true)));
          } else {
            setCurrentPayload({ error: 'Please select the data sources.' });
          }
          setJsonConfigModalOpen(true);
        }}>View JSON Config</Button>
      }>
      <Form layout="vertical" id="configurationForm"
        onFinish={createConfiguration}
        form={form}
        initialValues={
          {
            name: '', projectPath: '', mode: false, mode_only: false,

            data1SourceParentID: null, data1SourceVintages: [], data1Schema: "frame_sources", data1CustomSelectionStatement: '',
            data2SourceParentID: null, data2SourceVintages: [], data2Schema: "frame_sources", data2CustomSelectionStatement: '',

            block_names: [], variable_types: [],

            prediction: false, match_threshold: '', scoring_criteria: '', matched_pairs_table_name: '',
            clerical_review_candidates: false, clerical_review_candidates_table_name: '', clerical_review_thresholds: [], query_logic: '',

            use_mamba_models: false, saved_model: '', use_ada: false, use_rf: false, use_logit: false, feature_elimination_mode: false,
            training_data_name: '', saved_model_target: '', used_fuzzy_metrics: [],

            debug_blocks: []
          }}>
        {
          defaultLayout ?
            <Collapse size="small" collapsible="icon"
              activeKey={activePanels}
              onChange={(panels) => setActivePanels(panels)}
              items={[
                {
                  key: 'batchInformation',
                  label: 'Batch Information',
                  children: batchInformationFields
                },
                {
                  key: 'dataSources',
                  label: 'Data Sources',
                  children: dataSourcesFields
                },
                {
                  key: 'blockingAndVariableInformation',
                  label: 'Blocking and Variable Information',
                  children: blockingAndVariableInformationFields,
                  collapsible: (source1 && source2) ? 'icon' : 'disabled'
                },
                {
                  key: 'modelOutputs',
                  label: 'Model Outputs',
                  children: modelOutputsFields,
                  collapsible: (source1 && source2) ? 'icon' : 'disabled'
                },
                {
                  key: 'model',
                  label: 'The Model',
                  children: modelFields,
                  collapsible: (source1 && source2) ? 'icon' : 'disabled'
                },
                {
                  key: 'debugBlocks',
                  label: 'Debugging Blocks (Optional)',
                  children: debugBlocksFields,
                  collapsible: (source1 && source2) ? 'icon' : 'disabled'
                }
              ]} />
            :
            <>
              <Steps current={currentStep} onChange={(value) => setCurrentStep(value)}
                items={[
                  { title: 'Batch Information' },
                  { title: 'Data Sources' },
                  { title: 'Blocking and Variable Information' },
                  { title: 'Model Outputs' },
                  { title: 'The Model' },
                ]} />
              <div style={contentStyle}>
                {currentStep === 0 && batchInformationFields}
                {currentStep === 1 && dataSourcesFields}
                {currentStep === 2 && blockingAndVariableInformationFields}
                {currentStep === 3 && modelOutputsFields}
                {currentStep === 4 && modelFields}
                {currentStep === 5 && debugBlocksFields}
              </div>
            </>
        }
      </Form>
      <Modal title="JSON Configuration"
        open={jsonConfigModalOpen}
        width={800}
        styles={{ body: { maxHeight: '900px', overflow: 'auto' } }}
        footer={[
          <Button key="ok" type="primary" onClick={() => setJsonConfigModalOpen(false)}>OK</Button>
        ]}
        onCancel={() => setJsonConfigModalOpen(false)}>
        <ReactJson src={currentPayload}
          theme={themePreset === 'dark' ? 'twilight' : 'rjv-default'}
          displayObjectSize={false}
          displayDataTypes={false}
          enableClipboard={false} />
      </Modal>
    </Drawer>
  )
}
export default RecordLinkageConfigurationFullScreen;