import React from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SafeAreaWrapper = ({ children, style, edges = ['top', 'left', 'right'], ...props }) => {
  const insets = useSafeAreaInsets();
  const paddingStyle = {
    paddingTop: edges.includes('top') ? insets.top : 0,
    paddingLeft: edges.includes('left') ? insets.left : 0,
    paddingRight: edges.includes('right') ? insets.right : 0,
    paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
  };
  return (
    <View style={[paddingStyle, style]} {...props}>
      {children}
    </View>
  );
};

export default SafeAreaWrapper;