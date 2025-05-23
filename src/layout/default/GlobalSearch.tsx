import React, { useEffect, useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AutoComplete, Input, Tag } from 'antd';

import globalSearchStyles from './GlobalSearch.module.scss';

import { BehaviorSubject, of, forkJoin } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, switchMap, catchError } from 'rxjs/operators';

import { useRecoilValue, useRecoilState } from "recoil";
import { globalSearchTermAtom } from 'src/state/app/globalSearchTermAtom';
import { rulesAtom } from 'src/state/rule/rulesAtom';

const renderTitle = (title, count) => (
  <div style={{
    display: 'flex',
    justifyContent: 'space-between',
  }}>
    <span>{title}</span>
    <span>{count} matches</span>
  </div>
);

const GlobalSearch = () => {
  const location = useLocation();
  const locationRef = useRef();
  locationRef.current = location;

  const surveySpecificRules = useRecoilValue(rulesAtom);
  const surveySpecificRulesRef = useRef();
  surveySpecificRulesRef.current = surveySpecificRules;

  const [searchTermSubject, setSearchTermSubject] = useState(null);
  const [globalSearchTerm, setGlobalSearchTerm] = useRecoilState(globalSearchTermAtom);
  const [options, setOptions] = useState([]);

  useEffect(() => {
    if (searchTermSubject === null) {
      const sub = new BehaviorSubject('');
      setSearchTermSubject(sub);
    } else {
      const searchTermObservable = searchTermSubject.pipe(
        distinctUntilChanged(),
        filter(s => s.length >= 2),
        debounceTime(250),
        switchMap(term => {
          if (locationRef.current.pathname == '/') {
            return of(term);
          }
        })
      ).subscribe(term => {
        if (locationRef.current.pathname == '/') {
          const filteredSurveySpecificRulesNames = surveySpecificRulesRef.current.filter(rule =>
            rule.rule_name ? rule.rule_name.toLowerCase().includes(term.toLowerCase()) : false
          ).map((r, i) => {
            return {
              key: r.rule_name + i,
              value: r.rule_name,
              label: r.rule_name
            }
          });

          const filteredSurveySpecificRulesSourceCode = surveySpecificRulesRef.current.filter(rule =>
            rule.source_code?.toLowerCase().includes(term.toLowerCase())
          );

          setOptions([
            {
              label: renderTitle('Rule Names', filteredSurveySpecificRulesNames.length),
              options: [...filteredSurveySpecificRulesNames]
            },
            {
              label: renderTitle('Rule Source Code', filteredSurveySpecificRulesSourceCode.length),
              options: []
            }
          ])
        }
      },
        err => console.log(err));

      return () => {
        searchTermObservable.unsubscribe();
        searchTermSubject.unsubscribe();
      };
    }
  }, [searchTermSubject]);

  const onSearch = (data) => {
    if (searchTermSubject) {
      searchTermSubject.next(data);
    }
  };

  const onSelect = (data) => {
    setGlobalSearchTerm(data);
  };

  const onPressEnter = (e) => {
    setGlobalSearchTerm(e.target.value);
  };

  return (
    <>
      <AutoComplete
        options={options}
        className={globalSearchStyles.autoComplete}
        filterOption={false}
        defaultActiveFirstOption={false}
        defaultValue={globalSearchTerm}
        onSearch={onSearch}
        onSelect={onSelect}>
        <Input placeholder="Search & run commands" onPressEnter={onPressEnter} suffix={
          <><Tag>Ctrl</Tag><Tag>.</Tag></>
        } />
      </AutoComplete>
    </>
  );
}
export default GlobalSearch;