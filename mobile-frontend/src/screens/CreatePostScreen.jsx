import React, {useState} from 'react';
import {Image, Keyboard, Platform, StyleSheet, View, PermissionsAndroid} from 'react-native';
import {Dialog, Button, Portal, TextInput, Text, IconButton} from 'react-native-paper';
import * as ImagePicker from 'react-native-image-picker';
import AsyncStorage from "@react-native-async-storage/async-storage";
import {authTokenNames, isImage} from "../helpers";
import {useTranslation} from "react-i18next";
import {useNavigation} from "@react-navigation/native";

const CreatePostScreen = () => {
    const [photos, setPhotos] = useState([]);
    const [postDescription, setPostDescription] = useState("");
    const [dialog, setDialog] = useState({visible: false, content: ""});
    const {t} = useTranslation();
    const navigation = useNavigation();

    const handleRemovePhotos = (index) => {
        setPhotos(photos.filter((_, i) => i !== index));
    };

    const requestPhotoPermissionAndroid = async () => {
        if (Platform.OS !== 'android') return true;

        // Android 13+ ma READ_MEDIA_IMAGES zamiast READ_EXTERNAL_STORAGE
        try {
            if (Platform.Version >= 33) {
                const result = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                );
                return result === PermissionsAndroid.RESULTS.GRANTED;
            } else {
                const result = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
                );
                return result === PermissionsAndroid.RESULTS.GRANTED;
            }
        } catch (e) {
            return false;
        }
    };

    const handleChoosePhoto = async () => {
        Keyboard.dismiss();

        const hasPermission = await requestPhotoPermissionAndroid();
        if (!hasPermission) {
            setDialog({visible: true, content: "Brak uprawnień do zdjęć (permission denied)."});
            return;
        }

        const options = {
            mediaType: 'photo',
            selectionLimit: 1,
        };

        ImagePicker.launchImageLibrary(options, (response) => {
            console.log("ImagePicker response:", response);

            if (response.didCancel) return;

            if (response.errorCode) {
                setDialog({visible: true, content: `Błąd ImagePicker: ${response.errorCode}`});
                return;
            }

            if (response.assets && response.assets.length > 0) {
                const asset = response.assets[0];

                if (!asset.fileName) asset.fileName = `${Date.now()}.jpg`;

                if (asset.uri) {
                    setPhotos(prev => [...prev, asset]);
                }
            }
        });
    };

    const handleSubmit = async () => {
        if (!postDescription) {
            setDialog({visible: true, content: t('postDescRequired')});
            return;
        }

        const data = new FormData();

        photos.forEach(photo => {
            data.append('attachments', {
                name: photo.fileName,
                type: photo.type,
                uri: Platform.OS === 'android' ? photo.uri : photo.uri.replace('file://', ''),
            });
        });

        data.append('content', postDescription);

        const token = await AsyncStorage.getItem(authTokenNames.access_token);

        fetch('http://10.0.2.2:8000/api/posts/', {
            method: 'POST',
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
            },
            body: data
        })
            .then(response => {
                if (!response.ok)
                    throw new Error(JSON.stringify({code: response.status, message: response.statusText}));
                setPostDescription('');
                setPhotos([]);
                navigation.navigate("Home");
            })
            .catch(err => {
                console.log(err);
                setDialog({visible: true, content: `Błąd wysyłki posta: ${err?.message || err}`});
            });
    };

    const hideDialog = () => setDialog({visible: false, content: ""});

    return (
        <>
            <Portal>
                <Dialog visible={dialog.visible} onDismiss={hideDialog}>
                    <Dialog.Title>Info</Dialog.Title>
                    <Dialog.Content>
                        <Text variant="bodyMedium">{dialog.content}</Text>
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={hideDialog}>OK</Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>

            <View style={styles.container}>
                <TextInput
                    label={t('description')}
                    value={postDescription}
                    onChangeText={text => setPostDescription(text)}
                    style={styles.description}
                    multiline={true}
                />

                <Button onPress={handleChoosePhoto} mode={"contained-tonal"} style={styles.button}>
                    {t('addPhoto')}
                </Button>

                <View style={styles.photos}>
                    {photos.map((attachment, index) => (
                        <View key={index} style={styles.photoItem}>
                            <Image source={{uri: attachment.uri}} style={styles.image}/>
                            <IconButton
                                style={styles.deleteIcon}
                                iconColor={"crimson"}
                                icon="delete"
                                size={20}
                                onPress={() => handleRemovePhotos(index)}
                            />
                        </View>
                    ))}
                </View>

                <Button onPress={handleSubmit} mode={"contained"} style={styles.button}>
                    {t('createPost')}
                </Button>
            </View>
        </>
    );
};

const styles = StyleSheet.create({
    container: {padding: 16},
    description: {marginBottom: 12},
    button: {marginVertical: 8},
    photos: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 8},
    photoItem: {position: 'relative'},
    image: {width: 100, height: 100, borderRadius: 8},
    deleteIcon: {position: 'absolute', right: -10, top: -10, backgroundColor: 'white'},
});

export default CreatePostScreen;
