"use no memo";
import React from 'react';
import { FlexWidget, TextWidget, SvgWidget } from 'react-native-android-widget';

interface BalanceWidgetProps {
  totalBalance: string;
  currency: string;
  lastUpdate: string;
}

export function BalanceWidget({ totalBalance, currency, lastUpdate }: BalanceWidgetProps) {
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundColor: '#0F172A',
        borderRadius: 24,
        padding: 16,
        flexDirection: 'column',
      }}
    >
      <FlexWidget
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
        }}
      >
        <TextWidget
          text="Wally"
          style={{
            color: '#38BDF8',
            fontSize: 14,
            fontWeight: 'bold',
          }}
        />
        <TextWidget
          text={lastUpdate}
          style={{
            color: '#64748B',
            fontSize: 10,
          }}
        />
      </FlexWidget>

      <FlexWidget
        style={{
          flex: 1,
          justifyContent: 'center',
        }}
      >
        <TextWidget
          text="Tổng số dư"
          style={{
            color: '#94A3B8',
            fontSize: 12,
            marginBottom: 4,
          }}
        />
        <FlexWidget style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextWidget
            text={totalBalance}
            style={{
              color: '#F8FAFC',
              fontSize: 24,
              fontWeight: 'bold',
            }}
          />
          <TextWidget
            text={` ${currency}`}
            style={{
              color: '#38BDF8',
              fontSize: 14,
              fontWeight: 'bold',
              marginLeft: 4,
            }}
          />
        </FlexWidget>
      </FlexWidget>

      <FlexWidget
        style={{
          height: 4,
          width: 'match_parent',
          backgroundColor: '#1E293B',
          borderRadius: 2,
          marginTop: 12,
        }}
      >
        <FlexWidget
          style={{
            height: 'match_parent',
            width: 'match_parent',
            flex: 0.7,
            backgroundColor: '#38BDF8',
            borderRadius: 2,
          }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}
