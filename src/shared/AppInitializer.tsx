import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import Requests from 'src/services/Requests';
import { useRecoilValue, useRecoilState } from "recoil";
import { framesAtom } from 'src/state/frame/framesAtom';
import { frameSelectionModalOpenAtom } from 'src/state/frame/frameSelectionModalOpenAtom';
import { selectedFrameAtom } from 'src/state/frame/selectedFrameAtom';
import { selectedFrameObjectAtom } from 'src/state/frame/selectedFrameObjectAtom';
import { selectedSourcesAtom } from 'src/state/frame/selectedSourcesAtom';

const useAppInitializer = () => {
  let navigate = useNavigate();
  const [appInit, setAppInit] = useState(false);
  const [frames, setFrames] = useRecoilState(framesAtom);
  const [frameSelectionModalOpen, setFrameSelectionModalOpen] = useRecoilState(frameSelectionModalOpenAtom);
  const [selectedFrame, setSelectedFrame] = useRecoilState(selectedFrameAtom);
  const [selectedFrameObject, setSelectedFrameObject] = useRecoilState(selectedFrameObjectAtom);
  const [selectedSources, setSelectedSources] = useRecoilState(selectedSourcesAtom);

  useEffect(() => {
    const fetchData = async () => {
      const selectedFrame = sessionStorage.getItem('selectedFrame');
      const selectedSources = sessionStorage.getItem('selectedSources');
  
      if (selectedFrame) {
        setSelectedFrame(selectedFrame);

        Requests.getFrames().then(framesRes => {
          setFrames(framesRes.data);
          setSelectedFrameObject(framesRes.data.find(frame => frame.frame_name.includes(selectedFrame)));

          if (selectedSources) {
            setSelectedSources(JSON.parse(selectedSources));
          } else {
            setSelectedSources([]);
            // setFrameSelectionModalOpen(true);
          }
        })
      } else {
        navigate('/logout');
      }
    };
    fetchData();
  }, [])
  return appInit;
}

export default useAppInitializer;