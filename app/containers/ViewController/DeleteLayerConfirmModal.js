/**
 * Confirm before deleting the selected layer image.
 */

import React, { useEffect, useState } from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import CheckBox from '@react-native-community/checkbox';

import { styles } from './styles';

export function DeleteLayerConfirmModal({
  visible,
  onCancel,
  onConfirm,
  message = 'The currently selected image will be deleted and cannot be undone.',
  showDontShowAgain = true,
}) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    if (!visible) {
      setDontShowAgain(false);
    }
  }, [visible]);

  const handleConfirm = () => {
    if (showDontShowAgain) {
      onConfirm(dontShowAgain);
    } else {
      onConfirm();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.deleteLayerModalBackdrop}>
        <View style={styles.deleteLayerModalCard}>
          <Text style={styles.deleteLayerModalMessage}>{message}</Text>
          {showDontShowAgain ? (
            <View style={styles.deleteLayerModalCheckboxRow}>
              <CheckBox
                boxType="square"
                disabled={false}
                lineWidth={1}
                value={dontShowAgain}
                onValueChange={setDontShowAgain}
                style={styles.checkbox}
              />
              <Text style={styles.deleteLayerModalCheckboxLabel}>{"Don't show me this again"}</Text>
            </View>
          ) : null}
          <View style={styles.deleteLayerModalActions}>
            <TouchableOpacity style={styles.deleteLayerModalButton} onPress={onCancel}>
              <Text style={styles.deleteLayerModalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.deleteLayerModalButton, styles.deleteLayerModalDeleteButton]}
              onPress={handleConfirm}>
              <Text style={styles.deleteLayerModalDeleteText}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default DeleteLayerConfirmModal;
