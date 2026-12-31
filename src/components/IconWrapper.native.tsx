import React from 'react';
import {renderPapillon} from './CustomIcon';

const RNIcon = require('react-native-vector-icons/Ionicons').default;

interface IconWrapperProps {
  name: string;
  size?: number;
  color?: string;
  style?: any;
}

const IconWrapper: React.FC<IconWrapperProps> = ({name, size = 24, color = '#000', style}) => {
  return renderPapillon(name, size, color, style) ?? <RNIcon name={name} size={size} color={color} style={style} />;
};

export default IconWrapper;
