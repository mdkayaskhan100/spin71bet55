import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { getBackendUrl } from '../../config';
import { AdminPanelViewProps } from '../../types';
import { 
  Settings, Volume2, Tv, Check, Loader2, ShieldAlert, Globe2, Save, 
  RefreshCw, Play, Square, Wifi, AlertTriangle, HelpCircle, 
  Image, ExternalLink, ShieldAlert as ShieldIcon
} from 'lucide-react';

const AdminInput = ({ value, onSave, ...props }: any) => {
  const [localValue, setLocalValue] = useState(value || '');
  useEffect(() => { setLocalValue(value || ''); }, [value]);
  return (
    <input 
      {...props} 
      value={localValue} 
      onChange={(e) => setLocalValue(e.target.value)} 
      onBlur={() => { if (localValue !== (value || '')) onSave(localValue); }} 
    />
  );
};

const AdminTextarea = ({ value, onSave, ...props }: any) => {
  const [localValue, setLocalValue] = useState(value || '');
  useEffect(() => { setLocalValue(value || ''); }, [value]);
  return (
    <textarea 
      {...props} 
      value={localValue} 
      onChange={(e) => setLocalValue(e.target.value)} 
      onBlur={() => { if (localValue !== (value || '')) onSave(localValue); }} 
    />
  );
};

EOF
