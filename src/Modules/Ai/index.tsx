import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import MyText from '../../components/Mytext';
import adjust from '../../hooks/adjust';

const AskAi = () => {
    return (
        <View style={styles.conatiner}>
            <ScrollView>
                <MyText>AskAi</MyText>
            </ScrollView>


        </View>
    );
}

const styles = StyleSheet.create({
    conatiner: {
        flex: 1,
        marginHorizontal: adjust(12),
        paddingTop: adjust(20)
    }
})

export default AskAi;
