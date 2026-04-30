"use no memo";
import React from 'react';
import { requestWidgetUpdate } from 'react-native-android-widget';
import { BalanceWidget } from '../widgets/BalanceWidget';
import { QuickActionWidget } from '../widgets/QuickActionWidget';
import { getWidgetData } from '../widgets/widget-utils';

export async function updateWidgets() {
  try {
    const data = await getWidgetData();

    // Update Balance Widget
    await requestWidgetUpdate({
      widgetName: 'BalanceWidget',
      renderWidget: () => (
        <BalanceWidget 
          totalBalance={data.totalBalance} 
          currency={data.currency} 
          lastUpdate={data.lastUpdate} 
        />
      ),
    });

    // Update Quick Action Widget
    await requestWidgetUpdate({
      widgetName: 'QuickActionWidget',
      renderWidget: () => <QuickActionWidget />,
    });
    
    console.log('[WidgetSync] Update requested for all widgets');
  } catch (error) {
    console.error('[WidgetSync] Failed to request update:', error);
  }
}
