import React, {useEffect, useState} from 'react';
import {StyleSheet, View, Image, Platform, Keyboard, PermissionsAndroid} from 'react-native';
import {Button, Dialog, IconButton, Portal, Text, TextInput} from 'react-native-paper';
import * as ImagePicker from 'react-native-image-picker';
import {authTokenNames, isImage} from "../helpers";
import {useTranslation} from "react-i18next";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {useIsFocused, useNavigation} from "@react-navigation/native";


function UpdatePostScreen({route}) {
    const {postId} = route?.params;
    const [dialog, setDialog] = useState({visible: false, content: ""});
    const [content, setContent] = useState('');
    const [currentAttachments, setCurrentAttachments] = useState([]);
    const [attachmentsToDelete, setAttachmentsToDelete] = useState([]);
    const [newAttachments, setNewAttachments] = useState([]);
    const {t} = useTranslation();
    const isFocused = useIsFocused();
    const navigation = useNavigation();

    const handleFetchedData = (data) => {
        setContent(data?.content || "");
        setCurrentAttachments(data?.attachments || []);
    };

    const sendData = async () => {
        const data = new FormData();
        data.append('content', content);

        // usuń załączniki, które użytkownik zaznaczył do usunięcia
        attachmentsToDelete.forEach(attachmentId => {
            data.append('attachments_to_delete', attachmentId);
        });

        // dodaj nowe zdjęcia (wybrane z galerii)
        newAttachments.forEach(photo => {
            data.append('attachments', {
                name: photo.fileName,
                type: photo.type,
                uri: Platform.OS === 'android' ? photo.uri : photo.uri.replace('file://', ''),
            });
        });

        const token = await AsyncStorage.getItem(authTokenNames.access_token);

        const response = await fetch(`http://10.0.2.2:8000/api/posts/${postId}/`, {
            method: "PUT",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "multipart/form-data",
            },
            body: data
        });

        if (!response.ok) {
            throw new Error(JSON.stringify({code: response.status, message: response.statusText}));
        }

        // po udanym update wracamy na Home
        navigation.navigate("Home");
    };

    const handleSubmit = () => {
        if (!content) {
            setDialog({visible: true, content: t('postDescRequired')});
            return;
        }

        sendData().catch(e =>
            console.error(`Update ${e}`)
        );
    };

    const requestPhotoPermissionAndroid = async () => {
        if (Platform.OS !== 'android') return true;

        try {
            // Android 13+ (API 33) używa READ_MEDIA_IMAGES zamiast READ_EXTERNAL_STORAGE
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

            const asset = response.assets && response.assets.length > 0 ? response.assets[0] : null;
            if (!asset) return;

            if (!asset.fileName) asset.fileName = `${Date.now()}.jpg`;

            if (asset.uri) {
                setNewAttachments([...newAttachments, asset]);
            }
        });
    };

    const handleRemoveCurrentAttachment = (index) => {
        const attachmentToRemove = currentAttachments[index];
        if (attachmentToRemove?.id) {
            setAttachmentsToDelete([...attachmentsToDelete, attachmentToRemove.id]);
        }
        setCurrentAttachments(currentAttachments.filter((_, i) => i !== index));
    };

    const handleRemoveNewAttachment = (index) => {
        setNewAttachments(newAttachments.filter((_, i) => i !== index));
    };

    const getData = async () => {
        try {
            const token = await AsyncStorage.getItem(authTokenNames.access_token);
            const options = {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            };
            const response = await fetch(`http://10.0.2.2:8000/api/posts/${postId}/`, options);

            if (!response.ok) {
                throw new Error(JSON.stringify({code: response.status, message: response.statusText}));
            }

            handleFetchedData(await response.json());
        } catch (e) {
            console.error(`Post details fetch ${e}`);
        }
    };

    useEffect(() => {
        if (isFocused) {
            getData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isFocused]);

    return (
        <View style={styles.container}>
            <Portal>
                <Dialog visible={dialog.visible} onDismiss={() => setDialog({visible: false, content: ""})}>
                    <Dialog.Title>Info</Dialog.Title>
                    <Dialog.Content>
                        <Text variant="bodyMedium">{dialog.content}</Text>
                    </Dialog.Content>
                    <Dialog.Actions>
                        <Button onPress={() => setDialog({visible: false, content: ""})}>OK</Button>
                    </Dialog.Actions>
                </Dialog>
            </Portal>

            <TextInput
                label={t('description')}
                value={content}
                onChangeText={text => setContent(text)}
                multiline
                style={styles.input}
            />

            <Button onPress={handleChoosePhoto} mode={"contained-tonal"} style={styles.button}>
                {t('addPhoto')}
            </Button>

            <Text style={styles.sectionTitle}>{t('currentAttachments') || "Current attachments"}</Text>
            <View style={styles.attachments}>
                {currentAttachments.map((attachment, index) => (
                    isImage(attachment?.attachment) &&
                    <View key={index} style={styles.imageContainer}>
                        <Image source={{uri: attachment?.attachment}} style={styles.image}/>
                        <IconButton
                            style={styles.deleteIcon}
                            iconColor={"crimson"}
                            icon="delete"
                            size={20}
                            onPress={() => handleRemoveCurrentAttachment(index)}
                        />
                    </View>
                ))}
            </View>

            <Text style={styles.sectionTitle}>{t('newAttachments') || "New attachments"}</Text>
            <View style={styles.attachments}>
                {newAttachments.map((attachment, index) => (
                    isImage(attachment.uri) &&
                    <View key={index} style={styles.imageContainer}>
                        <Image source={{uri: attachment.uri}} style={styles.image}/>
                        <IconButton
                            style={styles.deleteIcon}
                            iconColor={"crimson"}
                            icon="delete"
                            size={20}
                            onPress={() => handleRemoveNewAttachment(index)}
                        />
                    </View>
                ))}
            </View>

            <Button onPress={handleSubmit} mode={"contained"} style={styles.button}>
                {t('updatePost')}
            </Button>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 10,
    },
    input: {
        marginBottom: 10,
    },
    button: {
        marginVertical: 8,
    },
    sectionTitle: {
        marginTop: 10,
        marginBottom: 6,
        fontWeight: '600',
    },
    attachments: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    imageContainer: {
        position: 'relative',
        margin: 5,
    },
    image: {
        width: 100,
        height: 100,
        margin: 5,
    },
    deleteIcon: {
        position: 'absolute',
        top: 0,
        right: 0,
    },
});

export default UpdatePostScreen;
