import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useCapsuleStore } from '../store/useCapsuleStore';
import { 
  TriggerType, 
  ContentType, 
  EventType, 
  PostcardTemplate, 
  TimeTrigger, 
  LocationTrigger, 
  EventTrigger, 
  MixedTrigger, 
  TextContent, 
  ImageContent, 
  VoiceContent, 
  PostcardContent 
} from '../types';
import { ImageCompressor } from '../utils/imageCompressor';
import { LocationMonitor } from '../utils/locationMonitor';
import dayjs from 'dayjs';

const CreateCapsule: React.FC = () => {
  const navigate = useNavigate();
  const addCapsule = useCapsuleStore(state => state.addCapsule);
  
  // 基本信息
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [recipient, setRecipient] = useState('');
  
  // 触发条件
  const [triggerType, setTriggerType] = useState<TriggerType>(TriggerType.TIME);
  
  // 时间触发
  const [triggerAt, setTriggerAt] = useState<string>(
    dayjs().add(1, 'day').format('YYYY-MM-DDTHH:mm')
  );
  
  // 地点触发
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [radius, setRadius] = useState<number>(100);
  
  // 事件触发
  const [eventType, setEventType] = useState<EventType>(EventType.CONTINUOUS_LOGIN);
  const [eventThreshold, setEventThreshold] = useState<number>(7);
  
  // 混合触发
  const [mixedConditions, setMixedConditions] = useState<Array<'time' | 'location' | 'event'>>(['time']);
  const [mixedLogic, setMixedLogic] = useState<'AND' | 'OR'>('AND');
  
  // 内容
  const [contentType, setContentType] = useState<ContentType>(ContentType.TEXT);
  
  // 文本内容
  const [textContent, setTextContent] = useState('');
  
  // 图片内容
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // 语音内容
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voiceDuration, setVoiceDuration] = useState<number>(0);
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  
  // 明信片内容
  const [postcardTemplate, setPostcardTemplate] = useState<PostcardTemplate>(PostcardTemplate.SUNSET);
  const [postcardMessage, setPostcardMessage] = useState('');
  const [postcardSender, setPostcardSender] = useState('');
  
  // 错误信息
  const [error, setError] = useState<string | null>(null);

  // 使用当前位置
  const handleUseCurrentLocation = async () => {
    try {
      const location = await LocationMonitor.getCurrentLocation();
      setLatitude(location.latitude);
      setLongitude(location.longitude);
      setError(null);
    } catch (err) {
      setError('无法获取当前位置，请检查权限设置');
      console.error('获取位置失败:', err);
    }
  };

  // 图片上传处理
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      // 压缩图片
      const compressedFile = await ImageCompressor.compress(file, {
        maxWidth: 1024,
        maxHeight: 1024,
        quality: 0.8,
      });

      setImageFile(compressedFile);
      
      // 生成预览
      const previewUrl = URL.createObjectURL(compressedFile);
      setImagePreview(previewUrl);
      setError(null);
    } catch (err) {
      setError('图片处理失败，请重试');
      console.error('图片压缩失败:', err);
    }
  };

  // 开始录音
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setVoiceBlob(blob);
        setVoiceDuration(Math.round(recorder.duration));
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);
      setError(null);
    } catch (err) {
      setError('录音权限被拒绝或设备不支持');
      console.error('录音失败:', err);
    }
  };

  // 停止录音
  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
    }
  };

  // 播放录音
  const playRecording = () => {
    if (!voiceBlob) return;
    const audioUrl = URL.createObjectURL(voiceBlob);
    const audio = new Audio(audioUrl);
    audio.play();
  };

  // 验证表单
  const validateForm = () => {
    if (!title.trim()) {
      setError('请输入胶囊标题');
      return false;
    }

    // 验证触发条件
    switch (triggerType) {
      case TriggerType.TIME:
        if (!triggerAt) {
          setError('请选择触发时间');
          return false;
        }
        if (new Date(triggerAt) <= new Date()) {
          setError('触发时间必须晚于当前时间');
          return false;
        }
        break;

      case TriggerType.LOCATION:
        if (!latitude || !longitude) {
          setError('请选择触发地点');
          return false;
        }
        if (radius <= 0) {
          setError('触发半径必须大于0');
          return false;
        }
        break;

      case TriggerType.EVENT:
        if (eventThreshold <= 0) {
          setError('触发阈值必须大于0');
          return false;
        }
        break;

      case TriggerType.MIXED:
        if (mixedConditions.length === 0) {
          setError('请至少选择一个触发条件');
          return false;
        }
        // 验证每个选中的条件
        if (mixedConditions.includes('time') && !triggerAt) {
          setError('请选择触发时间');
          return false;
        }
        if (mixedConditions.includes('location') && (!latitude || !longitude)) {
          setError('请选择触发地点');
          return false;
        }
        if (mixedConditions.includes('event') && eventThreshold <= 0) {
          setError('请设置触发阈值');
          return false;
        }
        break;
    }

    // 验证内容
    switch (contentType) {
      case ContentType.TEXT:
        if (!textContent.trim()) {
          setError('请输入文本内容');
          return false;
        }
        break;

      case ContentType.IMAGE:
        if (!imageFile) {
          setError('请上传图片');
          return false;
        }
        break;

      case ContentType.VOICE:
        if (!voiceBlob) {
          setError('请录制语音');
          return false;
        }
        break;

      case ContentType.POSTCARD:
        if (!postcardMessage.trim()) {
          setError('请输入明信片留言');
          return false;
        }
        break;
    }

    return true;
  };

  // 处理提交
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!validateForm()) return;

    try {
      // 构建触发条件
      let trigger;
      switch (triggerType) {
        case TriggerType.TIME:
          trigger = {
            type: TriggerType.TIME,
            triggerAt: new Date(triggerAt),
          } as TimeTrigger;
          break;

        case TriggerType.LOCATION:
          trigger = {
            type: TriggerType.LOCATION,
            latitude: latitude!, 
            longitude: longitude!, 
            radius,
          } as LocationTrigger;
          break;

        case TriggerType.EVENT:
          trigger = {
            type: TriggerType.EVENT,
            eventType,
            threshold: eventThreshold,
          } as EventTrigger;
          break;

        case TriggerType.MIXED:
          // 构建混合条件
          const conditions = [];
          if (mixedConditions.includes('time')) {
            conditions.push({
              type: TriggerType.TIME,
              triggerAt: new Date(triggerAt),
            });
          }
          if (mixedConditions.includes('location')) {
            conditions.push({
              type: TriggerType.LOCATION,
              latitude: latitude!, 
              longitude: longitude!, 
              radius,
            });
          }
          if (mixedConditions.includes('event')) {
            conditions.push({
              type: TriggerType.EVENT,
              eventType,
              threshold: eventThreshold,
            });
          }
          trigger = {
            type: TriggerType.MIXED,
            conditions,
            logic: mixedLogic,
          } as MixedTrigger;
          break;
      }

      // 构建内容
      let content;
      switch (contentType) {
        case ContentType.TEXT:
          content = {
            type: ContentType.TEXT,
            text: textContent,
          } as TextContent;
          break;

        case ContentType.IMAGE:
          // 将图片转换为DataURL存储
          const imageDataUrl = await ImageCompressor.fileToDataURL(imageFile!);
          content = {
            type: ContentType.IMAGE,
            url: imageDataUrl,
            originalName: imageFile!.name,
            size: imageFile!.size,
          } as ImageContent;
          break;

        case ContentType.VOICE:
          // 将语音转换为DataURL存储
          const voiceReader = new FileReader();
          const voiceDataUrl = await new Promise<string>((resolve) => {
            voiceReader.onload = (e) => resolve(e.target?.result as string);
            voiceReader.readAsDataURL(voiceBlob!);
          });
          content = {
            type: ContentType.VOICE,
            url: voiceDataUrl,
            duration: voiceDuration,
          } as VoiceContent;
          break;

        case ContentType.POSTCARD:
          content = {
            type: ContentType.POSTCARD,
            template: postcardTemplate,
            message: postcardMessage,
            sender: postcardSender || undefined,
          } as PostcardContent;
          break;
      }

      // 创建胶囊
      addCapsule({
        title,
        description: description || undefined,
        recipient: recipient || undefined,
        trigger,
        content,
      });

      // 清理资源
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
      if (voiceBlob) {
        URL.revokeObjectURL(URL.createObjectURL(voiceBlob));
      }

      // 导航到首页
      navigate('/');
    } catch (err) {
      setError('创建胶囊失败，请重试');
      console.error('创建胶囊失败:', err);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      style={containerStyle}
    >
      <h1 style={titleStyle}>创建时光胶囊</h1>
      
      {error && (
        <div style={errorStyle}>
          ⚠️ {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={formStyle}>
        {/* 基本信息 */}
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>基本信息</h2>
          <div style={formGroupStyle}>
            <label style={labelStyle}>标题</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              style={inputStyle}
              placeholder="给胶囊起个名字"
              required
            />
          </div>
          
          <div style={formGroupStyle}>
            <label style={labelStyle}>描述</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              style={textareaStyle}
              placeholder="简单描述一下这个胶囊"
              rows={3}
            />
          </div>
          
          <div style={formGroupStyle}>
            <label style={labelStyle}>收件人</label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              style={inputStyle}
              placeholder="留给自己或他人"
            />
          </div>
        </section>

        {/* 触发条件 */}
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>触发条件</h2>
          
          <div style={formGroupStyle}>
            <label style={labelStyle}>触发类型</label>
            <div style={radioGroupStyle}>
              {Object.values(TriggerType).map((type) => (
                <label key={type} style={radioLabelStyle}>
                  <input
                    type="radio"
                    value={type}
                    checked={triggerType === type}
                    onChange={(e) => setTriggerType(e as unknown as TriggerType)}
                    style={radioInputStyle}
                  />
                  <span style={radioTextStyle}>
                    {type === TriggerType.TIME && '时间触发'}
                    {type === TriggerType.LOCATION && '地点触发'}
                    {type === TriggerType.EVENT && '事件触发'}
                    {type === TriggerType.MIXED && '混合触发'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* 时间触发配置 */}
          {(triggerType === TriggerType.TIME || 
            (triggerType === TriggerType.MIXED && mixedConditions.includes('time'))) && (
            <div style={nestedSectionStyle}>
              <h3 style={nestedTitleStyle}>时间设置</h3>
              <div style={formGroupStyle}>
                <label style={labelStyle}>触发时间</label>
                <input
                  type="datetime-local"
                  value={triggerAt}
                  onChange={(e) => setTriggerAt(e.target.value)}
                  style={inputStyle}
                  min={dayjs().format('YYYY-MM-DDTHH:mm')}
                  required
                />
              </div>
            </div>
          )}

          {/* 地点触发配置 */}
          {(triggerType === TriggerType.LOCATION || 
            (triggerType === TriggerType.MIXED && mixedConditions.includes('location'))) && (
            <div style={nestedSectionStyle}>
              <h3 style={nestedTitleStyle}>地点设置</h3>
              <div style={formGroupStyle}>
                <div style={locationInputContainerStyle}>
                  <div style={locationInputWrapperStyle}>
                    <label style={labelStyle}>纬度</label>
                    <input
                      type="number"
                      value={latitude || ''}
                      onChange={(e) => setLatitude(parseFloat(e.target.value) || null)}
                      style={inputStyle}
                      step="0.000001"
                      placeholder="纬度"
                      required
                    />
                  </div>
                  <div style={locationInputWrapperStyle}>
                    <label style={labelStyle}>经度</label>
                    <input
                      type="number"
                      value={longitude || ''}
                      onChange={(e) => setLongitude(parseFloat(e.target.value) || null)}
                      style={inputStyle}
                      step="0.000001"
                      placeholder="经度"
                      required
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  style={secondaryButtonStyle}
                >
                  使用当前位置
                </button>
              </div>
              
              <div style={formGroupStyle}>
                <label style={labelStyle}>触发半径 (米)</label>
                <input
                  type="number"
                  value={radius}
                  onChange={(e) => setRadius(parseInt(e.target.value) || 100)}
                  style={inputStyle}
                  min="10"
                  max="1000"
                  required
                />
              </div>
            </div>
          )}

          {/* 事件触发配置 */}
          {(triggerType === TriggerType.EVENT || 
            (triggerType === TriggerType.MIXED && mixedConditions.includes('event'))) && (
            <div style={nestedSectionStyle}>
              <h3 style={nestedTitleStyle}>事件设置</h3>
              <div style={formGroupStyle}>
                <label style={labelStyle}>事件类型</label>
                <select
                  value={eventType}
                  onChange={(e) => setEventType(e as unknown as EventType)}
                  style={selectStyle}
                  required
                >
                  <option value={EventType.CONTINUOUS_LOGIN}>连续登录</option>
                </select>
              </div>
              
              <div style={formGroupStyle}>
                <label style={labelStyle}>触发阈值</label>
                <input
                  type="number"
                  value={eventThreshold}
                  onChange={(e) => setEventThreshold(parseInt(e.target.value) || 7)}
                  style={inputStyle}
                  min="1"
                  max="365"
                  required
                />
                <p style={helpTextStyle}>连续登录{eventThreshold}天后触发</p>
              </div>
            </div>
          )}

          {/* 混合触发配置 */}
          {triggerType === TriggerType.MIXED && (
            <div style={nestedSectionStyle}>
              <h3 style={nestedTitleStyle}>混合条件设置</h3>
              <div style={formGroupStyle}>
                <label style={labelStyle}>选择条件</label>
                <div style={checkboxGroupStyle}>
                  <label style={checkboxLabelStyle}>
                    <input
                      type="checkbox"
                      checked={mixedConditions.includes('time')}
                      onChange={(e) => {
                        setMixedConditions(prev => {
                          if (e.target.checked) {
                            return [...prev, 'time'];
                          } else {
                            return prev.filter(c => c !== 'time');
                          }
                        });
                      }}
                      style={checkboxInputStyle}
                    />
                    <span style={checkboxTextStyle}>时间条件</span>
                  </label>
                  
                  <label style={checkboxLabelStyle}>
                    <input
                      type="checkbox"
                      checked={mixedConditions.includes('location')}
                      onChange={(e) => {
                        setMixedConditions(prev => {
                          if (e.target.checked) {
                            return [...prev, 'location'];
                          } else {
                            return prev.filter(c => c !== 'location');
                          }
                        });
                      }}
                      style={checkboxInputStyle}
                    />
                    <span style={checkboxTextStyle}>地点条件</span>
                  </label>
                  
                  <label style={checkboxLabelStyle}>
                    <input
                      type="checkbox"
                      checked={mixedConditions.includes('event')}
                      onChange={(e) => {
                        setMixedConditions(prev => {
                          if (e.target.checked) {
                            return [...prev, 'event'];
                          } else {
                            return prev.filter(c => c !== 'event');
                          }
                        });
                      }}
                      style={checkboxInputStyle}
                    />
                    <span style={checkboxTextStyle}>事件条件</span>
                  </label>
                </div>
              </div>
              
              {mixedConditions.length > 1 && (
                <div style={formGroupStyle}>
                  <label style={labelStyle}>条件关系</label>
                  <select
                    value={mixedLogic}
                    onChange={(e) => setMixedLogic(e.target.value as 'AND' | 'OR')}
                    style={selectStyle}
                  >
                    <option value="AND">同时满足 (AND)</option>
                    <option value="OR">任意满足 (OR)</option>
                  </select>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 内容 */}
        <section style={sectionStyle}>
          <h2 style={sectionTitleStyle}>胶囊内容</h2>
          
          <div style={formGroupStyle}>
            <label style={labelStyle}>内容类型</label>
            <div style={radioGroupStyle}>
              {Object.values(ContentType).map((type) => (
                <label key={type} style={radioLabelStyle}>
                  <input
                    type="radio"
                    value={type}
                    checked={contentType === type}
                    onChange={(e) => setContentType(e as unknown as ContentType)}
                    style={radioInputStyle}
                  />
                  <span style={radioTextStyle}>
                    {type === ContentType.TEXT && '📝 文本消息'}
                    {type === ContentType.IMAGE && '🖼️ 图片'}
                    {type === ContentType.VOICE && '🎤 语音留言'}
                    {type === ContentType.POSTCARD && '💌 明信片'}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* 文本内容 */}
          {contentType === ContentType.TEXT && (
            <div style={nestedSectionStyle}>
              <h3 style={nestedTitleStyle}>文本内容</h3>
              <div style={formGroupStyle}>
                <label style={labelStyle}>消息 (支持Markdown)</label>
                <textarea
                  value={textContent}
                  onChange={(e) => setTextContent(e.target.value)}
                  style={textareaStyle}
                  placeholder="写下你想对未来说的话..."
                  rows={8}
                  required
                />
                <p style={helpTextStyle}>支持 **粗体**、*斜体*、[链接](url) 等Markdown格式</p>
              </div>
            </div>
          )}

          {/* 图片内容 */}
          {contentType === ContentType.IMAGE && (
            <div style={nestedSectionStyle}>
              <h3 style={nestedTitleStyle}>图片内容</h3>
              <div style={formGroupStyle}>
                <label style={fileInputLabelStyle}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    style={fileInputStyle}
                    required
                  />
                  <span style={fileInputTextStyle}>点击上传图片</span>
                </label>
                
                {imagePreview && (
                  <div style={imagePreviewContainerStyle}>
                    <img src={imagePreview} alt="预览" style={imagePreviewStyle} />
                    <button
                      type="button"
                      onClick={() => {
                        setImageFile(null);
                        setImagePreview(null);
                      }}
                      style={removeButtonStyle}
                    >
                      删除图片
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 语音内容 */}
          {contentType === ContentType.VOICE && (
            <div style={nestedSectionStyle}>
              <h3 style={nestedTitleStyle}>语音留言</h3>
              <div style={formGroupStyle}>
                <div style={voiceRecorderContainerStyle}>
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    style={{ 
                      ...voiceButtonStyle, 
                      background: isRecording ? '#ff4757' : '#667eea',
                    }}
                    disabled={isRecording && !mediaRecorder}
                  >
                    {isRecording ? '⏸️ 停止录音' : '🎤 开始录音'}
                  </button>
                  
                  {voiceDuration > 0 && (
                    <span style={voiceDurationStyle}>
                      时长: {voiceDuration}秒
                    </span>
                  )}
                </div>
                
                {voiceBlob && (
                  <div style={voiceControlsStyle}>
                    <button
                      type="button"
                      onClick={playRecording}
                      style={secondaryButtonStyle}
                    >
                      ▶️ 播放录音
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setVoiceBlob(null);
                        setVoiceDuration(0);
                      }}
                      style={removeButtonStyle}
                    >
                      删除录音
                    </button>
                  </div>
                )}
                
                {isRecording && (
                  <div style={recordingIndicatorStyle}>
                    <div style={recordingDotStyle}></div>
                    <span style={recordingTextStyle}>正在录音...</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 明信片内容 */}
          {contentType === ContentType.POSTCARD && (
            <div style={nestedSectionStyle}>
              <h3 style={nestedTitleStyle}>明信片</h3>
              <div style={formGroupStyle}>
                <label style={labelStyle}>选择模板</label>
                <div style={templateGridStyle}>
                  {Object.values(PostcardTemplate).map((template) => (
                    <label key={template} style={templateLabelStyle}>
                      <input
                        type="radio"
                        value={template}
                        checked={postcardTemplate === template}
                        onChange={(e) => setPostcardTemplate(e as unknown as PostcardTemplate)}
                        style={templateRadioStyle}
                      />
                      <div style={{
                        ...templatePreviewStyle,
                        background: getTemplateBackground(template),
                      }}>
                        <span style={templateNameStyle}>
                          {template === PostcardTemplate.SUNSET && '日落'}
                          {template === PostcardTemplate.MOUNTAIN && '山景'}
                          {template === PostcardTemplate.SEA && '海景'}
                          {template === PostcardTemplate.CITY && '城市'}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              
              <div style={formGroupStyle}>
                <label style={labelStyle}>留言</label>
                <textarea
                  value={postcardMessage}
                  onChange={(e) => setPostcardMessage(e.target.value)}
                  style={textareaStyle}
                  placeholder="写下你的祝福..."
                  rows={5}
                  required
                />
              </div>
              
              <div style={formGroupStyle}>
                <label style={labelStyle}>寄件人 (可选)</label>
                <input
                  type="text"
                  value={postcardSender}
                  onChange={(e) => setPostcardSender(e.target.value)}
                  style={inputStyle}
                  placeholder="你的名字"
                />
              </div>
            </div>
          )}
        </section>

        {/* 提交按钮 */}
        <div style={submitButtonContainerStyle}>
          <button
            type="submit"
            style={submitButtonStyle}
          >
            💌 封存胶囊
          </button>
        </div>
      </form>
    </motion.div>
  );
};

// 获取明信片模板背景
function getTemplateBackground(template: PostcardTemplate): string {
  switch (template) {
    case PostcardTemplate.SUNSET:
      return 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
    case PostcardTemplate.MOUNTAIN:
      return 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
    case PostcardTemplate.SEA:
      return 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';
    case PostcardTemplate.CITY:
      return 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)';
    default:
      return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  }
}

// 样式定义
const containerStyle: React.CSSProperties = {
  maxWidth: '800px',
  margin: '0 auto',
};

const titleStyle: React.CSSProperties = {
  fontSize: '2rem',
  color: '#fff',
  marginBottom: '30px',
  fontWeight: 600,
  textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
  textAlign: 'center',
};

const errorStyle: React.CSSProperties = {
  background: '#fff3cd',
  color: '#856404',
  padding: '15px',
  borderRadius: '8px',
  marginBottom: '20px',
  textAlign: 'center',
  fontWeight: 500,
};

const formStyle: React.CSSProperties = {
  background: 'rgba(255, 255, 255, 0.95)',
  borderRadius: '16px',
  padding: '30px',
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
};

const sectionStyle: React.CSSProperties = {
  marginBottom: '30px',
  paddingBottom: '20px',
  borderBottom: '1px solid #e0e0e0',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: '1.3rem',
  color: '#333',
  marginBottom: '20px',
  fontWeight: 600,
};

const nestedSectionStyle: React.CSSProperties = {
  marginLeft: '20px',
  marginTop: '15px',
  padding: '15px',
  background: '#f8f9fa',
  borderRadius: '8px',
};

const nestedTitleStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#555',
  marginBottom: '15px',
  fontWeight: 600,
};

const formGroupStyle: React.CSSProperties = {
  marginBottom: '20px',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  fontWeight: 600,
  color: '#555',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '2px solid #e0e0e0',
  borderRadius: '8px',
  fontSize: '1rem',
  transition: 'border-color 0.3s ease',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '2px solid #e0e0e0',
  borderRadius: '8px',
  fontSize: '1rem',
  resize: 'vertical',
  minHeight: '100px',
  transition: 'border-color 0.3s ease',
};

const selectStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '2px solid #e0e0e0',
  borderRadius: '8px',
  fontSize: '1rem',
  background: 'white',
  cursor: 'pointer',
  transition: 'border-color 0.3s ease',
};

const radioGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
};

const radioLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  cursor: 'pointer',
  padding: '10px',
  borderRadius: '8px',
  transition: 'background-color 0.3s ease',
};

const radioInputStyle: React.CSSProperties = {
  width: '18px',
  height: '18px',
  cursor: 'pointer',
};

const radioTextStyle: React.CSSProperties = {
  fontSize: '1rem',
  color: '#555',
  fontWeight: 500,
};

const checkboxGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '10px',
};

const checkboxLabelStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  cursor: 'pointer',
  padding: '10px',
  borderRadius: '8px',
  transition: 'background-color 0.3s ease',
};

const checkboxInputStyle: React.CSSProperties = {
  width: '18px',
  height: '18px',
  cursor: 'pointer',
};

const checkboxTextStyle: React.CSSProperties = {
  fontSize: '1rem',
  color: '#555',
  fontWeight: 500,
};

const locationInputContainerStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '15px',
  marginBottom: '10px',
};

const locationInputWrapperStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '5px',
};

const secondaryButtonStyle: React.CSSProperties = {
  padding: '10px 20px',
  border: '2px solid #667eea',
  borderRadius: '8px',
  fontSize: '1rem',
  fontWeight: 600,
  cursor: 'pointer',
  background: 'white',
  color: '#667eea',
  transition: 'all 0.3s ease',
};

const helpTextStyle: React.CSSProperties = {
  margin: '8px 0 0 0',
  fontSize: '0.85rem',
  color: '#888',
  fontStyle: 'italic',
};

const fileInputLabelStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '12px 24px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: 600,
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
};

const fileInputStyle: React.CSSProperties = {
  display: 'none',
};

const fileInputTextStyle: React.CSSProperties = {
  display: 'inline-block',
};

const imagePreviewContainerStyle: React.CSSProperties = {
  marginTop: '15px',
  textAlign: 'center',
  padding: '15px',
  background: '#f8f9fa',
  borderRadius: '8px',
};

const imagePreviewStyle: React.CSSProperties = {
  maxWidth: '100%',
  maxHeight: '300px',
  borderRadius: '8px',
  marginBottom: '10px',
  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
};

const removeButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  border: '2px solid #ff6b6b',
  borderRadius: '8px',
  fontSize: '0.9rem',
  fontWeight: 600,
  cursor: 'pointer',
  background: 'white',
  color: '#ff6b6b',
  transition: 'all 0.3s ease',
};

const voiceRecorderContainerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '15px',
  marginBottom: '15px',
};

const voiceButtonStyle: React.CSSProperties = {
  padding: '15px 30px',
  border: 'none',
  borderRadius: '8px',
  fontSize: '1.1rem',
  fontWeight: 600,
  cursor: 'pointer',
  color: 'white',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
};

const voiceDurationStyle: React.CSSProperties = {
  fontSize: '1rem',
  color: '#666',
  fontWeight: 600,
  padding: '10px 15px',
  background: '#f8f9fa',
  borderRadius: '8px',
};

const voiceControlsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '10px',
  marginBottom: '15px',
};

const recordingIndicatorStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '10px 15px',
  background: '#fff5f5',
  borderRadius: '8px',
  color: '#ff6b6b',
};

const recordingDotStyle: React.CSSProperties = {
  width: '10px',
  height: '10px',
  background: '#ff6b6b',
  borderRadius: '50%',
  animation: 'pulse 1.5s infinite',
};

const recordingTextStyle: React.CSSProperties = {
  fontSize: '0.95rem',
  fontWeight: 600,
};

const templateGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
  gap: '15px',
  marginBottom: '20px',
};

const templateLabelStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  cursor: 'pointer',
};

const templateRadioStyle: React.CSSProperties = {
  alignSelf: 'center',
  width: '18px',
  height: '18px',
  cursor: 'pointer',
};

const templatePreviewStyle: React.CSSProperties = {
  padding: '20px',
  borderRadius: '8px',
  color: 'white',
  textAlign: 'center',
  minHeight: '80px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
};

const templateNameStyle: React.CSSProperties = {
  fontSize: '0.95rem',
  fontWeight: 600,
};

const submitButtonContainerStyle: React.CSSProperties = {
  textAlign: 'center',
  marginTop: '30px',
};

const submitButtonStyle: React.CSSProperties = {
  padding: '15px 40px',
  border: 'none',
  borderRadius: '25px',
  fontSize: '1.2rem',
  fontWeight: 700,
  cursor: 'pointer',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  transition: 'all 0.3s ease',
  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
};

export default CreateCapsule;