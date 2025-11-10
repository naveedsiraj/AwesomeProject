import React, { FC } from 'react';
import { Text, TextProps, TextStyle } from 'react-native';
import adjust from '../hooks/adjust';

enum MY_FONTS {
  POPPINS = 'Poppins', // Poppins font family
}

interface MyTextProps extends TextProps {
  h1?: boolean;
  h2?: boolean;
  h3?: boolean;
  h4?: boolean;
  h5?: boolean;
  h6?: boolean;
  p?: boolean;
  color?: string
  bold?: boolean;
  italic?: boolean;
  fontFamily?: 'Poppins'; // Poppins font support
  style?: TextStyle;
  children: React.ReactNode;
}

const MyText: FC<MyTextProps> = ({
  h1,
  h2,
  h3,
  h4,
  h5,
  h6,
  p,
  bold,
  italic,
  fontFamily = MY_FONTS.POPPINS, // Default font family to Poppins
  children,
  color,
  style,
  ...rest
}) => {
  return (
    <Text
      style={[
        { fontFamily }, // Use the font family
        h1 && { fontSize: adjust(48) },
        h2 && { fontSize: adjust(32) },
        h3 && { fontSize: adjust(20) },
        h4 && { fontSize: adjust(18) },
        h5 && { fontSize: adjust(16) },
        h6 && { fontSize: adjust(14) },
        p && { fontSize: adjust(12) },
        bold && { fontWeight: '700' },
        italic && { fontStyle: 'italic' },
        color && {color:color},
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
};

export default MyText;