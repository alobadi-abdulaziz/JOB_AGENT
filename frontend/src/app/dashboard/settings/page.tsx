"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { settingsApi, getErrorMessage } from "@/lib/api";
import { CheckCircle, Key, Trash2 } from "lucide-react";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: settingsApi.get,
  });

  const updateKey = useMutation({
    mutationFn: settingsApi.updateApiKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      setApiKey("");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    },
  });

  const deleteKey = useMutation({
    mutationFn: settingsApi.deleteApiKey,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });

  const handleSaveKey = () => {
    if (!apiKey.trim()) return;
    updateKey.mutate({
      openai_api_key: apiKey,
      preferred_model: model,
      use_platform_key: false,
    });
  };

  const handleUsePlatformKey = () => {
    deleteKey.mutate();
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage your API keys and preferences.</p>
      </div>

      {/* API Key card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Key className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">OpenAI API Key</h2>
            <p className="text-sm text-gray-500">
              {settings?.has_openai_key
                ? "You have a custom API key stored"
                : "Using the platform key (rate limited)"}
            </p>
          </div>
        </div>

        {saved && (
          <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 px-4 py-3 rounded-lg text-sm mb-4">
            <CheckCircle className="w-4 h-4" />
            API key saved successfully
          </div>
        )}

        {updateKey.isError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-4">
            {getErrorMessage(updateKey.error)}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Your OpenAI API key
            </label>
            <div className="flex gap-2">
              <input
                type={showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="flex-1 px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="px-4 py-3 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors"
              >
                {showKey ? "Hide" : "Show"}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1.5">
              Your key is encrypted at rest and never exposed in plaintext.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Preferred model
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="gpt-4o-mini">GPT-4o-mini (recommended, fast)</option>
              <option value="gpt-4o">GPT-4o (higher quality)</option>
              <option value="gpt-3.5-turbo">GPT-3.5-turbo (cheapest)</option>
            </select>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSaveKey}
              disabled={!apiKey.trim() || updateKey.isPending}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {updateKey.isPending ? "Saving..." : "Save API key"}
            </button>

            {settings?.has_openai_key && (
              <button
                onClick={handleUsePlatformKey}
                disabled={deleteKey.isPending}
                className="flex items-center gap-2 px-4 py-3 border border-red-200 text-red-600 rounded-lg text-sm font-medium hover:bg-red-50 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-4 h-4" />
                Remove key
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Current status */}
      {settings && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
          <p className="text-sm text-gray-600">
            <span className="font-medium">Current mode: </span>
            {settings.use_platform_key
              ? "Using platform API key (rate limited)"
              : `Using your key with model: ${settings.preferred_model}`}
          </p>
        </div>
      )}
    </div>
  );
}
