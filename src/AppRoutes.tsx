import React, { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ConfigProvider, theme, Spin } from 'antd';
import enUS from 'antd/lib/locale/en_US';
const { defaultAlgorithm, darkAlgorithm, compactAlgorithm } = theme;

import Loader from './core/Loader';
import Login from 'src/pages/login/Login';
import Default from './layout/default/Default';
import RulesList from './pages/rules/rule-list/RulesList';
import RuleDetails from './pages/rules/rule-details/RuleDetails';
import Workloads from './pages/workloads/Workloads';
import StaffList from './pages/users/StaffList';
import Sources from './pages/sources/Sources';
import RecordLinkageConfigurationsList from './pages/record_linkage/RecordLinkageConfigurationsList';
import FrameLinkagesList from './pages/frame-linkages/FrameLinkagesList';

import { customTheme } from './styles/theme';
import loadingIconStyles from '/src/styles/loading-icon.module.scss';

import { useRecoilValue, useRecoilState } from "recoil";
import { themeAtom } from 'src/state/theme/themeAtom';
import { pageLoadingAtom } from 'src/state/app/pageLoadingAtom';
// import FrameSelectionModal from 'src/shared/FrameSelectionModal';
import SourceSelectionModal from 'src/shared/SourceSelectionModal';

const AppRoutes = () => {
  const [themePreset, setThemePreset] = useRecoilState(themeAtom);
  const pageLoading = useRecoilValue(pageLoadingAtom);

  useEffect(() => {
    const theme = localStorage.getItem("themePreset");
    if (theme) {
      setThemePreset(theme);
    } else {
      setThemePreset('default');
    }
  }, []);

  return (
    <>
      {pageLoading && <div className={loadingIconStyles.loaderContainer}>
        <div className={loadingIconStyles.loader}></div>
      </div>
      }
      <ConfigProvider
        theme={{
          ...customTheme,
          algorithm: (themePreset === 'dark') ? darkAlgorithm :
            (themePreset === 'compact') ? compactAlgorithm : defaultAlgorithm
        }}
      >
        <SourceSelectionModal />
        <BrowserRouter basename='ludwig'>
          <React.Fragment>
            <Loader />
            <Routes>
              <Route path="/" element={<Default />}>
                <Route index element={<RulesList />} />
                <Route path="/workloads" element={<Workloads />} />
                <Route path="/staff" element={<StaffList />} />
                <Route path="/source" element={<Sources />} />
                <Route path="/record_linkage_configuration_builder" element={<RecordLinkageConfigurationsList />} />
                <Route path="/frame-linkages" element={<FrameLinkagesList />} />
              </Route>
              <Route path="/rule/:id" element={<RuleDetails />} />
              <Route path="/login" element={<Login />} />
              <Route path="/logout" element={<Login />} />
            </Routes>
          </React.Fragment>
        </BrowserRouter>
      </ConfigProvider>
    </>
  )
}

export default AppRoutes;