import {
    Space, Table, Input, Card, Button, Typography, Form, Col, Divider, Row,
    Badge, message, Modal, Dropdown, Cascader, theme, Drawer, Select, Checkbox
} from 'antd';

import {
    DeleteFilled, CloseOutlined
} from '@ant-design/icons';
import {useRecoilValue, useRecoilState} from "recoil";
import {framesAtom} from 'src/state/frame/framesAtom';
import {rulesInconfigurationCartAtom} from 'src/state/rule/rulesInconfigurationCartAtom';
import {selectedFrameAtom} from 'src/state/frame/selectedFrameAtom';
import Requests from 'src/services/Requests';
import React, {useState} from "react";

const {TextArea} = Input;


const ConfigurationCart = (props) => {
    const frames = useRecoilValue(framesAtom);
    const [form] = Form.useForm();
    const [partitionInfo, setPartitionInfo] = useState({})
    const selectedFrame = useRecoilValue(selectedFrameAtom);
    const [data1Source, setData1Source] = useState('')
    const [data2Source, setData2Source] = useState('')
    const [data2disabled, setData2disabled] = useState(false)
    const [modelOnly, setModelOnly] = useState(false)
    const [predictionActivated, setPredictionActivated] = useState(false)
    const [clericalReviewThresholds, setClericalReviewThresholds] = useState([])
    const [querylogicActivated, setQueryLogicActivated] = useState(false)
    const [clericalReviewCandidatesActivated, setClericalReviewCandidatesActivated] = useState(false)
    const [modelConfigurationsActive, setModelConfigurationsActive] = useState(false)
    const [fuzzyValues, setFuzzyValues] = useState(true)
    const fuzzyOptions = [
        {value: 'feb.bag_distance', active: false, label: "Bag Distance", description: "Bag Distance"},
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
        {value: 'feb.jaro', active: false, label: "Jaro", description: "Jaro Comparator"},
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
        {value: 'feb.editex', active: false, label: "Editex", description: "Phonetic aware edit-distance."},
        {value: 'feb.posqgram3', active: false, label: "Positional Qgram (3)", description: "Positional Qgram."},
        {value: 'feb.qgram2', active: false, label: "Qgram (2, Bigram)", description: "Bigram Comparison"},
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
        {value: 'feb.swdist', active: false, label: "Smith-Waterman distance", description: "Smith-Waterman distance."},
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
        {value: 'feb.sortwinkler', active: false, label: "Winkler (Sorted)", description: "Winkler with sorted words"}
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
            return {'listed_variable_names': thresholds, 'query_logic': query_logic}
        } else {
            //otherwise, just return
            return thresholds[0]
        }
    }

    const createConfiguration = (values) => {
        console.log(values)
        let data1_name = frames.find(f => f.frame_name.includes(selectedFrame)).sources.find(s => s.id == values.data1SourceParentID[0])['source_name']
        let data2_name = frames.find(f => f.frame_name.includes(selectedFrame)).sources.find(s => s.id == values.data2SourceParentID[0])['source_name']
        let payload = {
            frames_id: frames.find(f => f.frame_name.includes(selectedFrame))['id'],
            name: values.name,
            source_parent_ids: [values.data1SourceParentID[0], values.data2SourceParentID[0]],
            source_vintage_ids: [values.data1SourceVintages.map(e => e[0]), values.data2SourceVintages.map(e => e[0])],
            config: {
                CONFIG: {
                    data1_name: frames.find(f => f.frame_name.includes(selectedFrame)).sources.find(s => s.id == values.data1SourceParentID[0])['source_name'],
                    data2_name: frames.find(f => f.frame_name.includes(selectedFrame)).sources.find(s => s.id == values.data2SourceParentID[0])['source_name'],
                    data1_schema: (values.data1Schema) ? values.data1Schema : 'frame_sources',
                    data2_schema: (values.data2Schema) ? values.data2Schema : 'frame_sources',
                    data1CustomSelectionStatement: values.data1CustomSelectionStatement,
                    data2CustomSelectionStatement: values.data2CustomSelectionStatement, custom_selection_statement: {
                        [data1_name]: createCustomSelectionStatement(values.data1CustomSelectionStatement, values.data1SourceVintages),
                        [data2_name]: createCustomSelectionStatement(values.data2CustomSelectionStatement, values.data2SourceVintages)
                    },
                    projectPath: values.projectPath,
                    mode: (data2disabled) ? 'deduplication' : false,
                    use_variable_filter: 'False', // deprecating this because they can use the filter only entry more easily.
                    variable_filter_info: {},
                    model_only: values.model_only,
                    prediction: values.prediction,
                    match_threshold: values.match_threshold,
                    scoring_criteria: values.scoring_criteria,
                    matched_pairs_table_name: values.matched_pairs_table_name,
                    clerical_review_candidates: values.clerical_review_candidates,
                    clerical_review_threshold: (values.clerical_review_thresholds) ? formatClericalReviewThreshold(values.clerical_review_thresholds, values.query_logic) : null,
                    clerical_review_candidates_table_name: values.clerical_review_candidates_table_name,
                    use_mamba_models: (values.use_mamba_models) ? values.saved_model : null,
                    saved_model: (values.saved_model) ? values.saved_model : 'False',
                    use_ada: (values.use_ada) ? values.use_ada : 'False',
                    use_rf: (values.use_rf) ? values.use_rf : 'False',
                    use_logit: (values.use_logit) ? values.use_logit : 'False',
                    feature_elimination_mode: (values.feature_elimination_mode) ? values.feature_elimination_mode : 'False',
                    training_data_name: (values.training_data_name) ? values.training_data_name : 'False',
                    saved_model_target: (values.saved_model_target) ? values.saved_model_target : 'change_saved_model_target',
                    debug_block: {},
                    debug_block_list: []
                },
                var_types: formatVariableTypes(values.variable_types),
                block_names: values.block_names,

            }
        };
        //now our loop to add debug block or an array of debug blocks
        if (values.debug_blocks && values.debug_blocks.length == 1) {
            //if we have a single block, create the CONFIG.debug_block
            for (const element in values.debug_blocks[0]['block_variable_information']) {
                console.log(values.debug_blocks[0]['block_variable_information'][element])
                payload.config.CONFIG['debug_block'][[values.debug_blocks[0]['block_variable_information'][element]['Variable Name']]] = values.debug_blocks[0]['block_variable_information'][element]['Value']
            }
            delete payload.config.CONFIG.debug_block_list
        } else if (values.debug_blocks &&  values.debug_blocks.length > 1) {
            for (const block in values.debug_blocks) {
                console.log(values.debug_blocks[block]['block_variable_information'])
                //inner loop -- through the possible entries in the block variable information
                for (const element in values.debug_blocks[block]['block_variable_information']) {
                    console.log(element)
                    const my_obj = {
                        'block_order': values.debug_blocks[block]['blockOrder']
                    }
                    ///this isn't quite working
                    my_obj[[values.debug_blocks[block]['block_variable_information'][element]['Variable Name']]] = values.debug_blocks[block]['block_variable_information'][element]['Value']
                    payload.config.CONFIG['debug_block_list'].push(my_obj)
                }
            }
            console.log(payload.config.CONFIG['debug_block_list'])
            delete payload.config.CONFIG.debug_block
        } else {
            //otherwise delete both
            delete payload.config.CONFIG.debug_block
            delete payload.config.CONFIG.debug_block_list
        }
        //Requests.createConfiguration(payload, 'mamba').then(res => {
        //  message.info(`Configuration has been saved!`);
        //}).finally(() => {
        //  props.onClose(true);
        // })
        console.log(payload)
        Requests.createConfiguration(payload, 'mamba')
    }
    const onVisibilityChange = () => {
        if (props.open) {
            if (props.action === 'edit' || props.action === 'clone') {
                console.log(props.rule);
                form.setFieldsValue({
                    source: [props.rule.source_parent_id, props.rule.source_vintage_id],
                    name: props.rule.rule_name,
                    ruleType: props.rule.rule_type,
                    ruleExecutionLevel: props.rule.rule_execution_level,
                    dataType: props.rule.data_type,
                    version: props.rule.version,
                    description: props.rule.description,
                    internal: props.rule.internal ? true : false
                })
            }
        } else {
            form.resetFields();
        }
    };
    return (
        <Drawer
            title="Record Linkage Creation Tab"
            open={props.open}
            onClose={() => props.onClose(false)}
            placement="bottom"
            size="large"
            //afterOpenChange={onVisibilityChange}
            footer={[
                <Button form="configurationForm" key="submit" htmlType="submit" type="primary">OK</Button>
            ]}>
            <Form layout="vertical" id="configurationForm"
                  onFinish={createConfiguration}
                  form={form}
                  initialValues={
                      {
                          "data1Schema": "frame_sources",
                          "data2Schema": "frame_sources",
                          "mode": "False"
                      }}>
                {/* Project Row */}
                <Divider orientation="left">Batch Information</Divider>
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="name"
                        label="Configuration Name"
                        tooltip="A name for your configuration."
                        required={false}
                    >
                        <TextArea rows={1} placeholder={""}/>
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="projectPath"
                        label="Project sub-folder"
                        tooltip="What is the name of the file where project files (e.g. models, custom_scoring_functions.py) are stored?"
                        required={false}
                    >
                        <TextArea rows={1} placeholder={""}/>
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="mode"
                        label={"Deduplication Mode"}
                        tooltip="Are you linking two datasets or de-duplicating a single dataset?"
                    >
                        <Checkbox
                            checked={data2disabled}
                            onChange={(e) => setData2disabled(e.target.checked)}
                        >
                        </Checkbox>
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="model_only"
                        label={"Model Only?"}
                        tooltip="Are you just generating a model and not attempting a larger linkage?"
                    >
                        <Checkbox
                            checked={modelOnly}
                            onChange={(e) => setModelOnly(e.target.checked)}
                        >
                        </Checkbox>
                    </Form.Item>
                </Row>
                {/* Data 1 Row */}
                <Divider orientation="left">Data Sources</Divider>
                <Row gutter={16} justify={"left"}>
                    Data 1(The first data source)
                </Row>
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        style={{marginInline: 5}}
                        label="Data 1 Source"
                        name="data1SourceParentID"
                        tooltip="The source_name of the first dataset you want to link"
                        rules={[
                            {required: true, message: "Please choose the source for 'Data 1' in your linkage."},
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
                                    label: source.source_name
                                }
                            }) : []}
                            placeholder="Please choose a source"
                            showSearch={true}
                            onChange={data1OnChange}
                        />
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        label="Source Vintages"
                        name="data1SourceVintages"
                        tooltip={`Select all vintages that you want to link
                                  from ${data1Source['source_name']}`}
                        rules={[
                            {
                                required: true,
                                message: "Please choose the vintages you wish to link for ".concat(data1Source['source_name'])
                            },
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
                    <Form.Item
                        style={{marginInline: 5}}
                        name="data1Schema"
                        label={`${data1Source['source_name']} schema`}
                        tooltip={`What Database Schema does ${data2Source['source_name']} live on ?`}
                        required={false}
                    >
                        <TextArea rows={1} placeholder={"default: frame_sources"}/>
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="data1CustomSelectionStatement"
                        label="Custom Selection Statement"
                        tooltip={`Other than vintages, are there any other restrictions for source ${data1Source['source_name']}`}
                        required={false}
                    >
                        <TextArea rows={1} placeholder={""}/>
                    </Form.Item>
                </Row>
                {/* Data 2 Row */}
                <Row gutter={16} justify={"left"}>
                    Data 2 (The second data source)
                </Row>
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        style={{marginInline: 5}}
                        label="Data 2 Source"
                        name="data2SourceParentID"
                        rules={[
                            {required: true, message: "Please choose the source for 'Data 2' in your linkage."},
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
                            disabled={data2disabled}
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
                    <Form.Item
                        style={{marginInline: 5}}
                        label="Source Vintages"
                        name="data2SourceVintages"
                        rules={[
                            {
                                required: true,
                                message: "Please choose the vintages you wish to link for ".concat(data2Source['source_name'])
                            },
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
                            disabled={data2disabled}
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
                    <Form.Item
                        style={{marginInline: 5}}
                        name="data2Schema"
                        label={`${data2Source['source_name']} schema`}
                        tooltip={`What Database Schema does ${data2Source['source_name']} live on ?`}
                        required={false}
                    >
                        <TextArea rows={1} placeholder={"default: frame_sources"}
                                  disabled={data2disabled}/>
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="data2CustomSelectionStatement"
                        label="Custom Selection Statement"
                        tooltip={`Other than vintages, are there any other restrictions for source ${data2Source['source_name']}`}
                        required={false}
                    >
                        <TextArea rows={1} placeholder={""} disabled={data2disabled}/>
                    </Form.Item>
                </Row>
                {/* Blocking Row */}
                <Divider orientation="left">Blocking and Variable Information</Divider>
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        label="Block Information"
                        tooltip={"Enter the blocks you wish to run."}
                    >
                        <Form.List name="block_names">
                            {(fields, {add, remove}) => (
                                <div style={{display: 'flex', rowGap: 16, flexDirection: 'column'}}>
                                    {fields.map((field) => (
                                        <Card
                                            size="small"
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
                                                label="Order"
                                                name={[field.name, 'order']}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label="Block Name"
                                                name={[field.name, 'block_name']}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label={`${data1Source['source_name']} variable(s)`}
                                                name={[field.name, 'data1BlockVar']}
                                                tooltip={'comma and space-separated variables used to construct this block.'}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label={`${data2Source['source_name']} variable(s)`}
                                                name={[field.name, 'data2BlockVar']}
                                                tooltip={'comma and space-separated variables used to construct this block.'}>
                                                <Input disabled={data2disabled}/>
                                            </Form.Item>
                                            <Form.Item
                                                label={`Parsed Block`}
                                                name={[field.name, 'parsedBlock']}
                                                hidden={true}
                                                defaultValue={0}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label={`Parsed Block`}
                                                name={[field.name, 'parsedBlock']}
                                                hidden={true}
                                                defaultValue={0}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label="Variable Filter Information"
                                                name={[field.name, "variable_filter_info"]}
                                                default={{}}>
                                                <Form.List name={[field.name, 'variable_filter_info']}>
                                                    {(subFields, subOpt) => (
                                                        <div style={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            rowGap: 16
                                                        }}>
                                                            {subFields.map((subField) => (
                                                                <Space key={subField.key}>
                                                                    <Form.Item
                                                                        label={`${data1Source['source_name']}`}
                                                                        name={[subField.name, 'data1VariableFilter']}>
                                                                        <Input placeholder=""/>
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        label={`${data2Source['source_name']}`}
                                                                        name={[subField.name, 'value']}>
                                                                        <Input placeholder=""/>
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        label={`Match Type`}
                                                                        name={[subField.name, 'match_type']}
                                                                    >
                                                                        <Input placeholder=""/>
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        label={`Fuzzy Name`}
                                                                        name={[subField.name, 'fuzzy_name']}
                                                                        rules={[
                                                                            {
                                                                                required: false,
                                                                                message: "Only select when Match Type='fuzzy' "
                                                                            }
                                                                        ]}>
                                                                        <Input
                                                                            placeholder='Only available when Match Type = Fuzzy'/>
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        label={`Test`}
                                                                        name={[subField.name, 'test']}>
                                                                        <Cascader
                                                                            options={[{value: '==', label: 'Equals'},
                                                                                {value: '!=', label: 'Does not equal'},
                                                                                {value: '>', label: 'Greater Than'},
                                                                                {
                                                                                    value: '>=',
                                                                                    label: 'Greater Than or Equal to'
                                                                                },
                                                                                {value: '<', label: 'Less Than'},
                                                                                {
                                                                                    value: '<=',
                                                                                    label: 'Less Than or Equal to'
                                                                                },
                                                                                {value: 'custom', label: 'Custom'}]}
                                                                            showSearch={true}
                                                                        />
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        label={`Filter Value`}
                                                                        name={[subField.name, 'filter_value']}>
                                                                        <Input placeholder=""/>
                                                                    </Form.Item>
                                                                    <CloseOutlined
                                                                        onClick={() => {
                                                                            subOpt.remove(subField.variable);
                                                                        }}
                                                                        //HEY, MONDAY YOU CAN PICK UP FROM HERE
                                                                    />
                                                                </Space>
                                                            ))}
                                                            <Button type="dashed" onClick={() => subOpt.add()} block>
                                                                + Add Variable Filter Information
                                                            </Button>
                                                        </div>
                                                    )}
                                                </Form.List>
                                            </Form.Item>
                                        </Card>
                                    ))}

                                    <Button type="dashed" onClick={() => add()} block>
                                        + Add Blocking Level
                                    </Button>
                                </div>
                            )}
                        </Form.List>
                    </Form.Item>
                </Row>
                {/* Variable Types Row */}
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        label="Variable Types"
                        tooltip={"Enter the independent variables (features) that will determine if a pair of records are a match."}>
                        <Form.List name="variable_types">
                            {(fields, {add, remove}) => (
                                <div style={{display: 'flex', rowGap: 16, flexDirection: 'column'}}>
                                    {fields.map((field) => (
                                        <Card
                                            size="small"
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
                                                label="Variable Name"
                                                name={[field.name, 'variable_name']}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label={`${data1Source['source_name']} variable`}
                                                name={[field.name, `${data1Source['source_name']}`]}
                                                tooltip={`Variable (field) name used to construct this variable in ${data1Source['source_name']}`}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label={`${data2Source['source_name']} variable`}
                                                name={[field.name, `${data2Source['source_name']}`]}
                                                tooltip={`Variable (field) name used to construct this variable in ${data2Source['source_name']}`}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label={`Match Type`}
                                                name={[field.name, 'match_type']}
                                                tooltip={`What type of match (see Readme) is used?`}>
                                                <Cascader
                                                    options={[{value: 'fuzzy', label: 'Fuzzy'},
                                                        {value: 'num_distance', label: 'Numeric Distance'},
                                                        {value: 'exact', label: 'Exact'},
                                                        {value: 'soundex', label: 'Soundex'},
                                                        {value: 'nysiis', label: 'NYSIIS'},
                                                        {value: 'geo_distance', label: 'Geographic Distance'},
                                                        {value: 'date', label: 'Date'},
                                                        {value: 'custom', label: 'Custom'}]}
                                                    showSearch={true}
                                                />
                                            </Form.Item>
                                            <Form.Item
                                                label={`Parsed Variable`}
                                                name={[field.name, 'parsed_variable']}
                                                hidden={true}
                                                defaultValue={0}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label={`Custom Variable Name`}
                                                name={[field.name, 'custom_variable_name']}
                                                tooltip={`If using a custom variable, enter its name here`}>
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label="Custom Variable Keyword Arguments"
                                                name={[field.name, "variable_filter_info"]}
                                                default={{}}>
                                                <Form.List name={[field.name, 'custom_kwarg_args']}>
                                                    {(subFields, subOpt) => (
                                                        <div style={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            rowGap: 16
                                                        }}>
                                                            {subFields.map((subField) => (
                                                                <Space key={subField.key}>
                                                                    <Form.Item
                                                                        label={`Keyword Argument Name`}
                                                                        name={[subField.name, 'kwargname']}>
                                                                        <Input placeholder=""/>
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        label={`Keyword Argument Value`}
                                                                        name={[subField.name, 'kwargvalue']}>
                                                                        <Input placeholder=""/>
                                                                    </Form.Item>
                                                                    <CloseOutlined
                                                                        onClick={() => {
                                                                            console.log(subField)
                                                                            console.log(subFields[subField['name']])
                                                                            subOpt.remove(subFields[subField]);
                                                                            console.log(subFields)
                                                                        }}
                                                                        //HEY, MONDAY YOU CAN PICK UP FROM HERE
                                                                    />
                                                                </Space>
                                                            ))}
                                                            <Button type="dashed" onClick={() => subOpt.add()} block>
                                                                + Add Custom Variable Kwargs
                                                            </Button>
                                                        </div>
                                                    )}
                                                </Form.List>
                                            </Form.Item>
                                            <Form.Item
                                                label={`Filter Only?`}
                                                name={[field.name, 'filter_only']}
                                                tooltip={`If using this variable only to filter your data, enter the requried information here`}
                                                default={{}}>
                                                <Form.List name={[field.name, 'filter_only']}>
                                                    {(subFields, subOpt) => (
                                                        <div style={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            rowGap: 16
                                                        }}>
                                                            {subFields.map((subField) => (
                                                                <Space key={subField.key}>
                                                                    <Form.Item
                                                                        label={`Filter Test`}
                                                                        tooltip={'What test are you filtering with?'}
                                                                        name={[subField.name, 'test']}>
                                                                        <Cascader
                                                                            options={[{value: '==', label: 'Equals'},
                                                                                {value: '!=', label: 'Does not equal'},
                                                                                {value: '>', label: 'Greater Than'},
                                                                                {
                                                                                    value: '>=',
                                                                                    label: 'Greater Than or Equal to'
                                                                                },
                                                                                {value: '<', label: 'Less Than'},
                                                                                {
                                                                                    value: '<=',
                                                                                    label: 'Less Than or Equal to'
                                                                                },
                                                                                {value: 'custom', label: 'Custom'}]}
                                                                            showSearch={true}
                                                                        />
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        label={`Value`}
                                                                        tooltip={'Enter the value you want to test on'}
                                                                        name={[subField.name, 'value']}>
                                                                        <Input placeholder=""/>
                                                                    </Form.Item>
                                                                    <CloseOutlined
                                                                        onClick={() => {
                                                                            subOpt.remove(subField.filter_only);
                                                                        }}
                                                                    />
                                                                </Space>
                                                            ))}
                                                            <Button type="dashed" onClick={() => subOpt.add()} block>
                                                                + Add Filter Information
                                                            </Button>
                                                        </div>
                                                    )}
                                                </Form.List>
                                            </Form.Item>
                                        </Card>
                                    ))}
                                                                                               <Button type="dashed" onClick={() => add()} block>
                                        + Add Variable Type
                                    </Button>
                                </div>
                            )}
                        </Form.List>
                    </Form.Item>
                </Row>
                {/* Model and Predictions */}
                <Divider orientation="left">Model Outputs</Divider>
                {/*model predictions row*/}
                <Row gutter={16} justify={"left"}>
                    Predictions
                </Row>
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        name="predictions"
                        label={"Generate?"}
                        tooltip="Do you want to generate predicted linkages using a model?"
                    >
                        <Checkbox
                            checked={predictionActivated}
                            onChange={(e) => setPredictionActivated(e.target.checked)}
                        >
                        </Checkbox>
                    </Form.Item>
                    <Form.Item
                        name="match_threshold"
                        label={"Match Threshold"}
                        tooltip="What is the match threshold you want to apply to your model?"
                    >
                        <TextArea
                            disabled={!predictionActivated} rows={1} placeholder={.5}/>
                    </Form.Item>

                    <Form.Item
                        name="scoring_criteria"
                        label={"Scoring Criteria"}
                        tooltip="What scoring criteria are you applying to the model?"
                    >
                        <TextArea
                            disabled={!predictionActivated} rows={1}/>
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="matched_pairs_table_name"
                        label={"Matched Pairs Table Name"}
                        tooltip="What is the name of the matched pairs table you want to push linkages to?"
                    >
                        <TextArea
                            disabled={!predictionActivated} rows={1}/>
                    </Form.Item>
                </Row>
                {/*clerical review candidates row*/}
                <Row gutter={16} justify={"left"}>
                    Clerical Review Candidates
                </Row>
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        name="clerical_review_candidates"
                        label={"Generate?"}
                        tooltip="Do you want to generate clerical review candidates?"
                    >
                        <Checkbox
                            checked={clericalReviewCandidatesActivated}
                            onChange={(e) => setClericalReviewCandidatesActivated(e.target.checked)}
                        >
                        </Checkbox>
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="clerical_review_candidates_table_name"
                        label={"Clerical Review Candidates Table Name"}
                        tooltip="What is the name of the clerical review candidates table you want to push candidate pairs to?"
                    >
                        <TextArea
                            disabled={!clericalReviewCandidatesActivated} rows={1}/>
                    </Form.Item>
                    <Form.Item
                        label="Clerical Review Thresholds"
                        name={"clerical_review_thresholds"}
                        default={{}}>
                        <Form.List name={'clerical_review_thresholds'}>
                            {(subFields, subOpt) => (
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    rowGap: 16
                                }}>
                                    {subFields.map((subField) => (
                                        <Space key={subField.key}>
                                            <Form.Item
                                                label={`Variable Name`}
                                                name={[subField.name, 'variable_name']}>
                                                <Input placeholder="" disabled={!clericalReviewCandidatesActivated} />
                                            </Form.Item>
                                            <Form.Item
                                                label={`Value`}
                                                name={[subField.name, 'value']}>
                                                <Input placeholder="" disabled={!clericalReviewCandidatesActivated} />
                                            </Form.Item>
                                            <CloseOutlined
                                                onClick={() => {
                                                    console.log(subField)
                                                    console.log(subFields[subField['variable_name']])
                                                    subOpt.remove(subFields[subField]);
                                                    console.log(subFields)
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
                    <Form.Item
                        label={`Query Logic`}
                        name={'query_logic'}
                        tooltip={`If using multiple thresholds, what is the logic to include candidates?`}>
                        <Cascader
                            defaultValue={'and'}
                            disabled={!clericalReviewCandidatesActivated}
                            options={[
                                {value: 'and', label: 'And'},
                                {value: 'or', label: 'Or'}]}
                            showSearch={true}
                        />
                    </Form.Item>
                </Row>
                <Divider orientation="left">The Model</Divider>
                {/*Model Configurations*/}
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        name="use_mamba_models"
                        label={"Use Built-In MAMBA models?"}
                        tooltip="Do you want to use built-in MAMBA models (Random Forest, Adaboost, Logit?"
                    >
                        <Checkbox
                            disabled={!predictionActivated}
                            onChange={(e) => setModelConfigurationsActive(e.target.checked)}
                        >
                        </Checkbox>
                    </Form.Item>
                    OR
                    <Form.Item
                        style={{marginInline: 20}}
                        name="saved_model"
                        label={"Used Saved Model?"}
                        tooltip="The name (including .joblib ending) of a pre-made model you wish to use."
                    >
                        <TextArea
                            disabled={modelConfigurationsActive} rows={1}
                        />
                    </Form.Item>

                </Row>
                {/*More Model Configurations: which model types to run*/}
                <Row gutter={16} justify={"left"}>
                    {/*More Model Configurations: Which models to use*/}
                    <Form.Item
                        style={{marginInline: 5}}
                        name="use_ada"
                        label={"Fit an AdaBoost Model?"}
                        tooltip="Do you want MAMBA to try to fit an AdaBoosted Tree Algorithm?"
                    >
                        <Checkbox
                            disabled={!modelConfigurationsActive} rows={1}
                        />
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="use_rf"
                        label={"Fit a Random Forest Model?"}
                        tooltip="Do you want MAMBA to try to fit Random Forest model?"
                    >
                        <Checkbox
                            disabled={!modelConfigurationsActive} rows={1}
                        />
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="use_logit"
                        label={"Fit a Logistic Regression?"}
                        tooltip="Do you want MAMBA to try to fit Logistic Regression model?"
                    >
                        <Checkbox
                            disabled={!modelConfigurationsActive} rows={1}
                        />
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="feature_elimination_model"
                        label={"Feature Elimination Mode?"}
                        tooltip="In feature elimination mode, MAMBA attempts to find the minimum number of features that attain the maximized fit.  This is more computationally expensive to build the model but results in much faster matching later. So it's vegetables...but for record linkage."
                    >
                        <Checkbox
                            disabled={!modelConfigurationsActive} rows={1}
                        />
                    </Form.Item>
                </Row>
                {/*More Model Configurations: Training data files/saved model configurations*/}
                <Row gutter={16} justify={"left"}>
                    {/*More Model Configurations: Training Data*/}
                    <Form.Item
                        style={{marginInline: 5}}
                        name="training_data_name"
                        label={"Training Data File"}
                        tooltip="The name of the file that contains the training data for the model."
                    >
                        <TextArea
                            disabled={!modelConfigurationsActive} rows={1}
                        />
                    </Form.Item>
                    <Form.Item
                        style={{marginInline: 5}}
                        name="saved_model_target"
                        label={"Saved Model Name?"}
                        tooltip="The name of the file you want to give your newly created model."
                    >
                        <TextArea
                            disabled={!modelConfigurationsActive} rows={1}
                        />
                    </Form.Item>
                </Row>
                {/*More Model Configurations: Fuzzy Metrics*/}
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        style={{marginInline: 5}}
                        label="Fuzzy Variables Used"
                        name="used_fuzzy_metrics"
                        valuePropName="checked">
                        <Checkbox.Group
                            options={fuzzyOptions}
                            onChange={setFuzzyValues}
                        />
                    </Form.Item>
                </Row>

                <Divider orientation="left">Debugging Blocks (optional)</Divider>
                {/*Debug Information row*/}
                <Row gutter={16} justify={"left"}>
                    <Form.Item
                        label="Debugging Blocks"
                        tooltip={"Enter the blocks you want to include as debug blocks."}>
                        <Form.List name="debug_blocks">
                            {(fields, {add, remove}) => (
                                <div style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    rowGap: 16
                                }}>
                                    {fields.map((field) => (
                                        <Card
                                            size="small"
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
                                                style={{marginInline: 20}}
                                                name={[field.name, 'blockOrder']}
                                                label={"Block Order"}
                                                tooltip="The block order of the debug block."
                                            >
                                                <Input/>
                                            </Form.Item>
                                            <Form.Item
                                                label="Block Variable Information"
                                                name={[field.name, "block_variable_information"]}
                                                default={{}}>
                                                <Form.List name={[field.name, 'block_variable_information']}>
                                                    {(subFields, subOpt) => (
                                                        <div style={{
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            rowGap: 16
                                                        }}>
                                                            {subFields.map((subField) => (
                                                                <Space key={subField.key}>
                                                                    <Form.Item
                                                                        style={{marginInline: 20}}
                                                                        name={[subField.name, 'Variable Name']}
                                                                        label={"Variable Name"}
                                                                        tooltip="The name of the Variable."
                                                                    >
                                                                        <Input/>
                                                                    </Form.Item>
                                                                    <Form.Item
                                                                        style={{marginInline: 20}}
                                                                        name={[subField.name, 'Value']}
                                                                        label={"Value"}
                                                                        tooltip="The value."
                                                                    >
                                                                        <Input/>
                                                                    </Form.Item>
                                                                    <CloseOutlined
                                                                        onClick={() => {
                                                                            subOpt.remove(subField.variable);
                                                                        }}
                                                                        //HEY, MONDAY YOU CAN PICK UP FROM HERE
                                                                    />
                                                                </Space>
                                                            ))}
                                                            <Button type="dashed" onClick={() => subOpt.add()} block>
                                                                + Add Block Selection Variable
                                                            </Button>
                                                        </div>
                                                    )}
                                                </Form.List>
                                            </Form.Item>

                                        </Card>
                                    ))}

                                    <Button type="dashed" onClick={() => add()} block>
                                        + Add a debugging block
                                    </Button>
                                </div>
                            )}
                        </Form.List>
                    </Form.Item>
                </Row>
            </Form>

        </Drawer>
    )
}
export default ConfigurationCart;