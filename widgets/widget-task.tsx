"use no memo";
import { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { BalanceWidget } from './BalanceWidget';
import { QuickActionWidget } from './QuickActionWidget';
import { getWidgetData } from './widget-utils';
import { Linking } from 'react-native';

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const { widgetInfo, renderWidget, clickAction } = props;
  const { widgetName } = widgetInfo;

  // Handle Clicks
  if (clickAction === 'OPEN_ADD_TRANSACTION') {
    Linking.openURL('wally://add');
    return;
  }
  
  if (clickAction === 'OPEN_APP') {
    Linking.openURL('wally://');
    return;
  }

  // Handle Rendering
  const data = await getWidgetData();

  switch (widgetName) {
    case 'BalanceWidget':
      renderWidget(
        <BalanceWidget 
          totalBalance={data.totalBalance} 
          currency={data.currency} 
          lastUpdate={data.lastUpdate} 
        />
      );
      break;

    case 'QuickActionWidget':
      renderWidget(<QuickActionWidget />);
      break;
  }
}
