import { useState } from 'react';
import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { Button, Field } from './ui';
import { QUESTION_TYPES } from '../lib/constants';
import type { ScreeningQuestion, QuestionType } from '../types';

export function QuestionBuilder({ value, onChange }: { value: ScreeningQuestion[]; onChange: (value: ScreeningQuestion[]) => void }) {
  const [optionDrafts, setOptionDrafts] = useState<Record<number, string>>({});
  const addQuestion = () => onChange([...value, { question: '', type: 'text', is_required: false, options: [], sort_order: value.length }]);
  const update = (index: number, patch: Partial<ScreeningQuestion>) => onChange(value.map((q, i) => i === index ? { ...q, ...patch } : q));
  const remove = (index: number) => onChange(value.filter((_, i) => i !== index).map((q, i) => ({ ...q, sort_order: i })));
  const addOption = (index: number) => {
    const draft = (optionDrafts[index] || '').trim();
    if (!draft) return;
    const current = value[index]?.options || [];
    if (current.some(option => option.toLowerCase() === draft.toLowerCase())) return;
    update(index, { options: [...current, draft] }); setOptionDrafts(prev => ({ ...prev, [index]: '' }));
  };
  return <div className="question-builder"><div className="question-builder-head"><div><h3>Screening questions</h3><p>Ask candidates consistent, job-related questions before submission.</p></div><Button type="button" variant="outline" size="sm" onClick={addQuestion}><Plus size={15}/> Add question</Button></div>
    {value.length === 0 ? <div className="question-empty">No screening questions added. Candidates can apply without answering additional questions.</div> : value.map((question, index) => <div className="question-card" key={question.id || index}><div className="question-card-top"><span className="question-number"><GripVertical size={14}/> Question {index + 1}</span><button type="button" className="icon-button danger-hover" onClick={() => remove(index)} aria-label="Remove question"><Trash2 size={16}/></button></div><Field label="Question"><input className="input" value={question.question} onChange={e => update(index, { question: e.target.value })} placeholder="e.g. How many years of React experience do you have?" maxLength={500}/></Field><div className="question-controls"><Field label="Answer type"><select className="input" value={question.type} onChange={e => update(index, { type: e.target.value as QuestionType, options: ['single_select','multi_select'].includes(e.target.value) ? question.options : [] })}>{QUESTION_TYPES.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}</select></Field><label className="checkbox-line"><input type="checkbox" checked={question.is_required} onChange={e => update(index, { is_required: e.target.checked })}/> Required question</label></div>{['single_select','multi_select'].includes(question.type) && <div className="options-editor"><span className="field-label">Answer options</span><div className="option-chips">{question.options.map(option => <button type="button" key={option} className="option-chip" onClick={() => update(index, { options: question.options.filter(item => item !== option) })}>{option} <span>×</span></button>)}</div><div className="option-add"><input className="input" value={optionDrafts[index] || ''} onChange={e => setOptionDrafts(prev => ({ ...prev, [index]: e.target.value }))} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addOption(index); } }} placeholder="Add an option"/><Button type="button" size="sm" variant="secondary" onClick={() => addOption(index)}>Add</Button></div></div>}</div>)}
  </div>;
}
