import { Text, TouchableOpacity } from 'react-native';

export default function Button({ label, onPress, className, disabled }: any) {
  return (
    <TouchableOpacity 
      onPress={onPress}
      disabled={disabled}
      className={`w-full bg-black rounded-xl py-3 items-center justify-center ${className} ${disabled ? 'opacity-50' : ''}`}
    >
      <Text className="text-white font-semibold text-base">{label}</Text>
    </TouchableOpacity>
  );
}