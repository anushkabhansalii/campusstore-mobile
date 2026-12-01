import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, type PressableProps, StyleSheet, Text, View } from 'react-native';

// Web version of the tab bar: a simple bottom bar with Home and Explore.
// On iOS/Android, app-tabs.tsx uses the native tab bar instead.
export default function AppTabs() {
  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      <TabList style={styles.tabBar}>
        <TabTrigger name="home" href="/" asChild>
          <TabButton>Home</TabButton>
        </TabTrigger>
        <TabTrigger name="explore" href="/explore" asChild>
          <TabButton>Explore</TabButton>
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

function TabButton({ children, isFocused, ...props }: TabTriggerSlotProps) {
  return (
    <Pressable {...(props as PressableProps)} style={styles.tabButton}>
      <View style={[styles.pill, isFocused && styles.pillActive]}>
        <Text style={[styles.label, isFocused && styles.labelActive]}>{children}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  slot: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
  },
  pill: {
    paddingVertical: 6,
    paddingHorizontal: 18,
    borderRadius: 16,
  },
  pillActive: {
    backgroundColor: '#EEF2FF',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  labelActive: {
    color: '#4338CA',
  },
});
