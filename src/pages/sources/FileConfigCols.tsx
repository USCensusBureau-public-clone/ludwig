import { useEffect, useRef, useState } from 'react';
import { PlusOutlined } from '@ant-design/icons';
import {
  Input, Tag, Flex, theme
} from 'antd';
const tagInputStyle = {
  width: 120,
  height: 22,
  marginInlineEnd: 8,
  verticalAlign: 'top',
};
const FileConfigCols = (props) => {
  const { token } = theme.useToken();
  const [inputVisible, setInputVisible] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef(null);
  useEffect(() => {
    if (inputVisible) {
      inputRef.current?.focus();
    }
  }, [inputVisible]);
  const showInput = () => {
    setInputVisible(true);
  };
  const handleInputConfirm = () => {
    if (inputValue) {
      props.subOpt.add(inputValue);
    }
    setInputVisible(false);
    setInputValue('');
  };
  const tagPlusStyle = {
    height: 22,
    background: token.colorBgContainer,
    borderStyle: 'dashed',
  };
  return (
    <Flex gap="4px 0" wrap>
      {props.form.getFieldValue(["fileConfigs", props.field.name, "cols"]) &&
        props.form.getFieldValue(["fileConfigs", props.field.name, "cols"]).map((col, index) => (
          <Tag key={index}
            closeIcon
            onClose={(e) => {
              e.preventDefault();
              props.subOpt.remove(index);
            }}>{col}</Tag>
        ))}
      {inputVisible ? (
        <Input
          ref={inputRef}
          type="text"
          size="small"
          style={tagInputStyle}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={handleInputConfirm}
          onPressEnter={handleInputConfirm}
        />) : (
        <Tag style={tagPlusStyle} icon={<PlusOutlined />} onClick={showInput}>
          Add Columns
        </Tag>
      )}
    </Flex>
  )
}
export default FileConfigCols;