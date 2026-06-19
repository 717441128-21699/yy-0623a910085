import React, { useEffect } from 'react';
import { useDidShow, useDidHide } from '@tarojs/taro';
import { usePrepStore } from '@/store/usePrepStore';
import './app.scss';

function App(props) {
  const hydrate = usePrepStore((s) => s.hydrate);

  useEffect(() => {
    hydrate();
    console.log('[App] store hydrated');
  }, [hydrate]);

  useDidShow(() => {
    hydrate();
    console.log('[App] didShow rehydrate');
  });

  useDidHide(() => {});

  return props.children;
}

export default App;
