import React, { useState } from 'react';
import { View, StyleSheet, SectionList, TouchableOpacity } from 'react-native';
import { Text, Searchbar } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Colors, Spacing, Radius, FontSize } from '../src/constants/theme';
import { baseApi } from '../src/store/baseApi';

interface FAQ { id: string; question: string; answer: string; category: string; }
interface ApiRes<T> { success: boolean; data: T }

const faqApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getFaqs: b.query<ApiRes<FAQ[]>, void>({ query: () => '/faqs' }),
  }),
});
const { useGetFaqsQuery } = faqApi;

export default function FAQScreen() {
  const { data, isLoading } = useGetFaqsQuery();
  const faqs = data?.data || [];
  const [expanded, setExpanded] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const filtered = faqs.filter(f =>
    f.question.toLowerCase().includes(search.toLowerCase()) ||
    f.answer.toLowerCase().includes(search.toLowerCase())
  );

  // Group by category
  const groups = filtered.reduce<Record<string, FAQ[]>>((acc, f) => {
    (acc[f.category] = acc[f.category] || []).push(f);
    return acc;
  }, {});

  const sections = Object.entries(groups).map(([cat, items]) => ({ title: cat, data: items }));

  return (
    <View style={s.container}>
      <View style={s.header}>
        <TouchableOpacity onPress={() => router.back()}><Ionicons name="arrow-back" size={22} color={Colors.text} /></TouchableOpacity>
        <Text style={s.headerTitle}>❓ Câu hỏi thường gặp</Text>
        <View style={{ width: 22 }} />
      </View>

      <Searchbar
        placeholder="Tìm câu hỏi..."
        value={search}
        onChangeText={setSearch}
        style={s.search}
        inputStyle={{ color: Colors.text }}
        placeholderTextColor={Colors.textMuted}
        iconColor={Colors.textMuted}
      />

      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        contentContainerStyle={{ paddingBottom: 40 }}
        renderSectionHeader={({ section }) => (
          <Text style={s.sectionHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={s.faqItem}
            onPress={() => setExpanded(expanded === item.id ? null : item.id)}
            activeOpacity={0.7}
          >
            <View style={s.faqQ}>
              <Text style={s.faqQuestion}>{item.question}</Text>
              <Ionicons name={expanded === item.id ? 'chevron-up' : 'chevron-down'} size={18} color={Colors.textMuted} />
            </View>
            {expanded === item.id && (
              <Text style={s.faqAnswer}>{item.answer}</Text>
            )}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={s.empty}>
            <Ionicons name="help-circle-outline" size={64} color={Colors.textMuted} />
            <Text style={s.emptyText}>{isLoading ? 'Đang tải...' : 'Không tìm thấy'}</Text>
          </View>
        }
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 55, paddingHorizontal: Spacing.lg, paddingBottom: Spacing.md },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  search: { marginHorizontal: Spacing.lg, backgroundColor: Colors.inputBg, borderRadius: Radius.lg, marginBottom: Spacing.md },
  sectionHeader: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary, paddingHorizontal: Spacing.lg, paddingTop: Spacing.lg, paddingBottom: Spacing.sm },
  faqItem: { marginHorizontal: Spacing.lg, backgroundColor: Colors.surface, borderRadius: Radius.md, marginBottom: Spacing.sm, padding: Spacing.md },
  faqQ: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  faqQuestion: { fontSize: FontSize.md, fontWeight: '600', color: Colors.text, flex: 1, marginRight: Spacing.sm },
  faqAnswer: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: Spacing.sm, lineHeight: 20 },
  empty: { justifyContent: 'center', alignItems: 'center', paddingTop: 80, gap: Spacing.md },
  emptyText: { color: Colors.textMuted, fontSize: FontSize.md },
});

