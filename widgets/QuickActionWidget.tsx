"use no memo";
import React from 'react';
import { FlexWidget, TextWidget, SvgWidget } from 'react-native-android-widget';

export function QuickActionWidget() {
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#0F172A',
        borderRadius: 24,
        padding: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
      }}
    >
      <FlexWidget
        clickAction="OPEN_ADD_TRANSACTION"
        style={{
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: '#1E293B',
          borderRadius: 16,
          padding: 12,
          width: 'match_parent',
          flex: 1,
          marginRight: 6,
        }}
      >
        <TextWidget
          text="+"
          style={{
            color: '#38BDF8',
            fontSize: 24,
            fontWeight: 'bold',
          }}
        />
        <TextWidget
          text="Ghi chép"
          style={{
            color: '#F8FAFC',
            fontSize: 11,
            fontWeight: 'bold',
            marginTop: 4,
          }}
        />
      </FlexWidget>

      <FlexWidget
        clickAction="OPEN_APP"
        style={{
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: '#1E293B',
          borderRadius: 16,
          padding: 12,
          width: 'match_parent',
          flex: 1,
          marginLeft: 6,
        }}
      >
        <TextWidget
          text="🏠"
          style={{
            color: '#38BDF8',
            fontSize: 20,
          }}
        />
        <TextWidget
          text="Trang chủ"
          style={{
            color: '#F8FAFC',
            fontSize: 11,
            fontWeight: 'bold',
            marginTop: 4,
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
