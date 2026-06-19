export default defineAppConfig({
  pages: [
    'pages/todo/index',
    'pages/handover/index',
    'pages/feedback/index',
    'pages/followUp/index',
    'pages/create/index',
    'pages/detail/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#0EA5E9',
    navigationBarTitleText: '正畸协作',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#94A3B8',
    selectedColor: '#0EA5E9',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/todo/index',
        text: '待办'
      },
      {
        pagePath: 'pages/handover/index',
        text: '交接'
      },
      {
        pagePath: 'pages/feedback/index',
        text: '回填'
      },
      {
        pagePath: 'pages/followUp/index',
        text: '提醒'
      }
    ]
  }
})
