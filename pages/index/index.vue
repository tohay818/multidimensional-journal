<template>
	<background></background>
	<ocr v-if="showOcr"></ocr>
	<statusBar>
		<view class="container">
			<!-- 轮播图部分 -->
			<swiper class="swiper"  :autoplay="true" :interval="3000" :duration="1000" :circular="true">
				<swiper-item class="swiper-item" v-for="(item, index) in swiperList" :key="index" @click="handleSwiperClick(index)">
					<image class="swiper-item-image" :src="item" mode="aspectFill"></image>
				</swiper-item>
			</swiper>

			<!-- 近期记账卡片 -->
			<view class="notice-card">
				<view class="notice-header">
					<view class="tab-buttons">
						<view 
							class="tab-button" 
							:class="{ active: activeTab === 'records' }"
							@click="switchTab('records')"
						>近期记账</view>
						<view 
							class="tab-button" 
							:class="{ active: activeTab === 'todos' }"
							@click="switchTab('todos')"
						>今日安排</view>
					</view>
					<text class="notice-more" @click="handleMoreClick">查看更多</text>
				</view>
				
				<!-- 近期记账标签页 -->
				<template v-if="activeTab === 'records'">
					<!-- 添加筛选按钮组 -->
					<view class="filter-group">
						<view 
							v-for="(label, type) in filterLabels"
							:key="type"
							class="filter-item" 
							:class="{ 
								active: selectedFilters.includes(type),
								[type]: selectedFilters.includes(type)
							}"
							@click="setFilter(type)"
						>{{ label }}</view>
					</view>
					
					<scroll-view class="notice-scroll" scroll-y>
						<view 
							class="notice-item" 
							v-for="(item, index) in filteredRecords" 
							:key="index"
							@click="handleRecordClick(item)"
						>
							<text class="notice-dot" :class="getRecordClass(item)"></text>
							<text class="notice-text">{{ formatRecordContent(item) }}</text>
							<view class="notice-actions">
								<text class="notice-time">{{ formatRecordTime(item.create_time) }}</text>
								<!-- 修改结束运动按钮 -->
								<button 
									v-if="item.type === '运动记录' && item.status === 'start'"
									class="action-btn end-btn"
									@click.stop="handleEndExercise(item)"
								>结束</button>
							</view>
						</view>
						<view v-if="filteredRecords.length === 0" class="empty-tip">
							暂无记录
						</view>
					</scroll-view>
				</template>
				
				<!-- 今日安排标签页 -->
				<template v-if="activeTab === 'todos'">
					<!-- 添加筛选按钮组 -->
					<view class="filter-group">
						<view 
							v-for="(label, type) in todoFilterLabels"
							:key="type"
							class="filter-item" 
							:class="{ 
								active: selectedTodoFilter === type,
								[type]: selectedTodoFilter === type
							}"
							@click="setTodoFilter(type)"
						>{{ label }}</view>
					</view>
					
					<scroll-view class="notice-scroll" scroll-y>
						<view 
							class="notice-item" 
							v-for="todo in filteredTodoList" 
							:key="todo._id"
							@click="handleRecordClick(todo)"
						>
							<view class="notice-dot study"></view>
							<text class="notice-text">{{ formatTodoContent(todo) }}</text>
							<view class="notice-status">
								<text class="status-text" :class="formatTodoStatus(todo).status">
									{{ formatTodoStatus(todo).text }}
								</text>
								<button 
									v-if="formatTodoStatus(todo).status === 'in_progress'"
									class="complete-btn"
									@click.stop="completeTodo(todo)"
								>完成</button>
								<button 
									v-if="formatTodoStatus(todo).status === 'not_started'"
									class="start-early-btn"
									@click.stop="startEarly(todo)"
								>提前开始</button>
								<button 
									v-if="formatTodoStatus(todo).status === 'expired'"
									class="delay-btn"
									@click.stop="delayComplete(todo)"
								>延期完成</button>
							</view>
						</view>
						<view v-if="todoList.length === 0" class="empty-tip">
							暂无待办事项
						</view>
					</scroll-view>
				</template>
				
				<!-- 添加按钮 -->
				<view class="add-button" @click="handleAddClick">
					<text class="add-icon">+</text>
				</view>
			</view>
		
			<!-- 账本类型弹出层 -->
			<popup v-model:showOrNot="showAccountPopup" position="bottom">
				<view class="records-grid">
					<view class="record-item study" @click="handleCardClick('study', -1)">
						<view class="record-item-text">学习账</view>
						<view class="record-tags">
							<view class="record-tag" @click.stop="handleTagClick('study', 0)">学习计划</view>
							<view class="record-tag" @click.stop="handleTagClick('study', 1)">作业清单</view>
						</view>
					</view>
					<view class="record-item thought" @click="handleCardClick('thought', -1)">
						<view class="record-item-text">思想账</view>
						<view class="record-tags">
							<view class="record-tag" @click.stop="handleTagClick('thought', 0)">想法随记</view>
							<view class="record-tag" @click.stop="handleTagClick('thought', 1)">反思总结</view>
						</view>
					</view>
					<view class="record-item sport" @click="handleCardClick('sport', -1)">
						<view class="record-item-text">运动账</view>
						<view class="record-tags">
							<view class="record-tag" @click.stop="handleTagClick('sport', 0)">运动记录</view>
							<view class="record-tag" @click.stop="handleTagClick('sport', 1)">乐跑规划</view>
						</view>
					</view>
					<view class="record-item finance" @click="handleCardClick('finance', -1)">
						<view class="record-item-text">财务账</view>
						<view class="record-tags">
							<view class="record-tag" @click.stop="handleTagClick('finance', 0)">支出</view>
							<view class="record-tag" @click.stop="handleTagClick('finance', 1)">收入</view>
						</view>
					</view>
					<view class="record-item diet" @click="handleCardClick('diet', -1)">
						<view class="record-item-text">作息账</view>
						<view class="record-tags">
							<view class="record-tag" @click.stop="handleTagClick('diet', 0)">饮食记录</view>
							<view class="record-tag" @click.stop="handleTagClick('diet', 1)">睡眠记录</view>
						</view>
					</view>
					<view class="record-item more" @click="handleMoreClick">
						<view class="record-item-text-center">其他</view>
						<text class="MoreAccount">+</text>
					</view>
				</view>
			</popup>

			<!-- 添加记录弹窗 -->
			<popup 
				:showOrNot="showPopup ? 'show' : 'hidden'"
				@update:showOrNot="val => handlePopupClose()"
			>
				<view class="add-dialog">
					<view class="dialog-header">
						<text class="title">{{ selectedType }}</text>
						<text class="close" @click="closeDialog">×</text>
					</view>
					
					<text v-if="validationError && selectedType !== '反思总结'" class="error-tip">{{ validationError }}</text>
					
					<view class="dialog-content">
						<!-- 基础内容输入框 -->
						<template v-if="selectedType === '学习计划'">
							<view class="input-group">
								<text class="input-label">计划标题</text>
								<input
									v-model="recordTitle"
									class="title-input"
									placeholder="请输入计划标题"
									maxlength="50"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">计划内容</text>
								<view class="content-input-container">
									<textarea
										v-model="recordContent"
										class="content-input"
										placeholder="请输入计划内容"
										maxlength="500"
									></textarea>
									<view class="content-tools">
										<view class="tool-btn" @click="addNumbering">
											<text class="tool-text">添加序号</text>
										</view>
										<view 
											class="upload-button" 
											@click="chooseImage"
											v-if="thoughtImages.length < 9"
										>
											<text class="upload-icon">+</text>
										</view>
									</view>
									<view class="image-preview" v-if="thoughtImages.length > 0">
										<view 
											v-for="(image, index) in thoughtImages" 
											:key="index" 
											class="image-preview-item"
										>
											<image 
												:src="image" 
												mode="aspectFill" 
												class="preview-image"
												@click="previewImage(index)"
											/>
											<text 
												class="delete-image" 
												@click.stop="deleteImage(index)"
											>×</text>
										</view>
									</view>
								</view>
							</view>
							
							<view class="input-group">
								<text class="input-label">开始时间</text>
								<view class="time-picker-container">
									<picker
										mode="multiSelector"
										:value="startTimeArray"
										:range="timeArray"
										@change="onStartTimeChange"
										@columnchange="onTimeColumnChange"
										class="time-picker"
									>
										<view class="picker-text">{{ formatDateTime(startTime) }}</view>
									</picker>
									<view class="quick-time-buttons">
										<view 
											v-for="(item, index) in quickDateList" 
											:key="index"
											class="quick-time-btn" 
											:class="{ 'selected': selectedQuickDate === item.days, [submitBtnClass]: selectedQuickDate === item.days }"
											@click="setQuickStartDate(item.days)"
										>{{ item.label }}</view>
										<view class="quick-time-edit-btn" @click="showQuickDateEditor = 'show'">
											<text class="edit-icon">✎</text>
										</view>
									</view>
								</view>
							</view>
							
							<view class="input-group">
								<text class="input-label">结束时间</text>
								<view class="time-picker-container">
									<picker
										mode="multiSelector"
										:value="endTimeArray"
										:range="endTimeRangeArray"
										@change="onEndTimeChange"
										@columnchange="onTimeColumnChange"
										class="time-picker"
									>
										<view class="picker-text">{{ formatDateTime(endTime) }}</view>
									</picker>
									<view class="quick-time-buttons">
										<view 
											v-for="(item, index) in quickTimeList" 
											:key="index"
											class="quick-time-btn" 
											:class="{ 'selected': selectedQuickTime === item.duration, [submitBtnClass]: selectedQuickTime === item.duration }"
											@click="setQuickEndTime(item.duration)"
										>{{ item.label }}</view>
										<view class="quick-time-edit-btn" @click="showQuickTimeEditor = 'show'">
											<text class="edit-icon">✎</text>
										</view>
									</view>
								</view>
							</view>
							
							<view class="input-group">
								<text class="input-label">紧急程度</text>
								<slider
									min="1"
									max="5"
									:value="urgencyLevel"
									show-value
									@change="e => urgencyLevel = e.detail.value"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">重要程度</text>
								<slider
									min="1"
									max="5"
									:value="importanceLevel"
									show-value
									@change="e => importanceLevel = e.detail.value"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">完成难度</text>
								<slider
									min="1"
									max="5"
									:value="difficultyLevel"
									show-value
									@change="e => difficultyLevel = e.detail.value"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">完成意愿</text>
								<slider
									min="1"
									max="5"
									:value="willingness"
									show-value
									@change="e => willingness = e.detail.value"
								/>
							</view>
							
							<!-- 添加目标绑定 -->
							<view class="input-group">
								<text class="input-label">绑定目标</text>
								<view class="goal-binding" @click="showGoalSelector = true">
									<text v-if="selectedGoalIds.length > 0" class="selected-goals">
										<text v-for="(goalId, index) in selectedGoalIds" :key="goalId">
											{{ selectedGoals[index]?.title }}
											<text v-if="index < selectedGoalIds.length - 1">, </text>
										</text>
										<text class="change-goal">更换</text>
									</text>
									<text v-else class="bind-goal">选择目标</text>
								</view>
							</view>
						</template>
						
						<!-- 作业清单模板 -->
						<template v-if="selectedType === '作业清单'">
							<view class="input-group">
								<text class="input-label">作业标题</text>
								<input
									v-model="recordTitle"
									class="title-input"
									placeholder="请输入作业标题"
									maxlength="30"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">作业内容</text>
								<view class="content-input-container">
									<textarea
										v-model="recordContent"
										class="content-input"
										placeholder="请输入作业内容"
										maxlength="500"
										@input="onHomeworkContentInput"
									></textarea>
									<view class="content-tools">
										<view class="tool-btn" @click="addNumbering">
											<text class="tool-text">添加序号</text>
										</view>
										<view 
											class="upload-button" 
											@click="chooseImage"
											v-if="thoughtImages.length < 9"
										>
											<text class="upload-icon">+</text>
										</view>
									</view>
									<view class="image-preview" v-if="thoughtImages.length > 0">
										<view 
											v-for="(image, index) in thoughtImages" 
											:key="index" 
											class="image-preview-item"
										>
											<image 
												:src="image" 
												mode="aspectFill" 
												class="preview-image"
												@click="previewImage(index)"
											/>
											<text 
												class="delete-image" 
												@click.stop="deleteImage(index)"
											>×</text>
										</view>
									</view>
								</view>
							</view>
							
							<view class="input-group">
								<text class="input-label">作业学科</text>
								<input
									v-model="homeworkSubject"
									class="subject-input"
									:placeholder="subjectPlaceholder"
									@input="onSubjectInput"
								/>
							</view>
							
							<deadline-picker
								v-model="endTime"
								label="截止时间"
								:submitBtnClass="submitBtnClass"
								:currentTime="getTodayDateTime()"
							/>
							
							<view class="input-group">
								<text class="input-label">紧急程度</text>
								<slider
									min="1"
									max="5"
									:value="urgencyLevel"
									show-value
									@change="e => urgencyLevel = e.detail.value"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">重要程度</text>
								<slider
									min="1"
									max="5"
									:value="importanceLevel"
									show-value
									@change="e => importanceLevel = e.detail.value"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">完成难度</text>
								<slider
									min="1"
									max="5"
									:value="difficultyLevel"
									show-value
									@change="e => difficultyLevel = e.detail.value"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">完成意愿</text>
								<slider
									min="1"
									max="5"
									:value="willingness"
									show-value
									@change="e => willingness = e.detail.value"
								/>
							</view>
							
							<!-- 添加目标绑定 -->
							<view class="input-group">
								<text class="input-label">绑定目标</text>
								<view class="goal-binding" @click="showGoalSelector = true">
									<text v-if="selectedGoalIds.length > 0" class="selected-goals">
										<text v-for="(goalId, index) in selectedGoalIds" :key="goalId">
											{{ selectedGoals[index]?.title }}
											<text v-if="index < selectedGoalIds.length - 1">, </text>
										</text>
										<text class="change-goal">更换</text>
									</text>
									<text v-else class="bind-goal">选择目标</text>
								</view>
							</view>
						</template>
						
						<!-- 财务账模板 -->
						<template v-if="selectedType === '支出'">
							<view class="input-group">
								<text class="input-label">支出说明</text>
								<input
									v-model="recordContent"
									class="title-input"
									placeholder="请输入支出说明"
									maxlength="50"
								/>
							</view>
							
							<!-- 添加支出类型输入 -->
							<view class="input-group">
								<text class="input-label">支出类型</text>
								<view class="type-selector">
									<input
										v-model="recordType"
										class="type-input"
										placeholder="请选择或输入类型"
									/>
									<view class="quick-types">
										<text 
											v-for="(type, index) in expenseTypes" 
											:key="index"
											class="type-tag"
											:class="{ 'active': recordType === type }"
											@click="recordType = type"
										>{{ type }}</text>
									</view>
								</view>
							</view>
							
							<view class="input-group">
								<text class="input-label">支出金额</text>
								<input
									v-model="amount"
									type="digit"
									class="amount-input"
									placeholder="请输入金额"
								/>
							</view>
						</template>
						
						<template v-if="selectedType === '收入'">
							<view class="input-group">
								<text class="input-label">收入说明</text>
								<input
									v-model="recordContent"
									class="title-input"
									placeholder="请输入收入说明"
									maxlength="50"
								/>
							</view>
							
							<!-- 添加收入类型输入 -->
							<view class="input-group">
								<text class="input-label">收入类型</text>
								<view class="type-selector">
									<input
										v-model="recordType"
										class="type-input"
										placeholder="请选择或输入类型"
									/>
									<view class="quick-types">
										<text 
											v-for="(type, index) in incomeTypes" 
											:key="index"
											class="type-tag"
											:class="{ 'active': recordType === type }"
											@click="recordType = type"
										>{{ type }}</text>
									</view>
								</view>
							</view>
							
							<view class="input-group">
								<text class="input-label">收入金额</text>
								<input
									v-model="amount"
									type="digit"
									class="amount-input"
									placeholder="请输入金额"
								/>
							</view>
						</template>
						
						<!-- 开始运动模板 -->
						<template v-if="selectedType === '开始运动'">
							<view class="input-group">
								<text class="input-label">运动类型</text>
								<view class="reflection-type-container">
									<input
										v-model="selectedStage"
										class="type-input"
										placeholder="选择或输入运动类型"
										@blur="showTypeOptions = false"
									/>
									<view class="dropdown-btn" @click="toggleTypeOptions">
										<text class="dropdown-icon">▼</text>
									</view>
									<view class="type-options" v-if="showTypeOptions">
										<view 
											v-for="(type, index) in exerciseStages" 
											:key="index"
											class="type-option"
											:class="{ 'selected2': selectedStage === type }"
											@click="selectType(type)"
										>
											{{ type }}
										</view>
									</view>
								</view>
							</view>
							<view style="height: 500rpx;"></view>
						</template>
						
						<!-- 结束运动模板 -->
						<template v-if="selectedType === '结束运动'">
							<view class="input-group">
								<text class="input-label">维维将自动匹配最近的开始运动数据</text>
							</view>
							<view class="input-group">
								<text class="input-label">运动类型</text>
								<view class="reflection-type-container">
									<input
										:value="lastRecord"
										v-model="selectedStage"
										class="type-input"
										placeholder="选择或输入运动类型"
										@blur="showTypeOptions = false"
									/>
									<view class="dropdown-btn" @click="toggleTypeOptions">
										<text class="dropdown-icon">▼</text>
									</view>
									<view class="type-options" v-if="showTypeOptions">
										<view 
											v-for="(type, index) in exerciseStages" 
											:key="index"
											class="type-option"
											:class="{ 'selected2': selectedStage === type }"
											@click="selectType(type)"
										>
											{{ type }}
										</view>
									</view>
								</view>
							</view>
							<view style="height: 500rpx;"></view>
						</template>
						
						<!-- 想法随记模板 -->
						<template v-if="selectedType === '想法随记'">
							<view class="input-group">
								<text class="input-label">随记标题</text>
								<input
									v-model="recordTitle"
									class="title-input"
									placeholder="请输入随记标题"
									maxlength="30"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">随记内容</text>
								<view class="content-input-container">
									<textarea
										v-model="recordContent"
										class="content-input"
										placeholder="请输入你的想法随记..."
										maxlength="1000"
									></textarea>
									<view class="content-tools">
										<view class="tool-btn" @click="addNumbering">
											<text class="tool-text">添加序号</text>
										</view>
										<view 
											class="upload-button" 
											@click="chooseImage"
											v-if="thoughtImages.length < 9"
										>
											<text class="upload-icon">+</text>
										</view>
									</view>
									<view class="image-preview" v-if="thoughtImages.length > 0">
										<view 
											v-for="(image, index) in thoughtImages" 
											:key="index" 
											class="image-preview-item"
										>
											<image 
												:src="image" 
												mode="aspectFill" 
												class="preview-image"
												@click="previewImage(index)"
											/>
											<text 
												class="delete-image" 
												@click.stop="deleteImage(index)"
											>×</text>
										</view>
									</view>
								</view>
							</view>
							
							<emotion-picker
								v-model="selectedEmotions"
								:content="recordContent"
							/>
						</template>

						<!-- 反思总结模板 -->
						<template v-if="selectedType === '反思总结'">
							<view class="reflection-tabs">
								<view 
									v-for="(tab, index) in reflectionTypes" 
									:key="index"
									class="tab-item"
									:class="{ 'active': selectedReflectionType === tab }"
									@click="selectedReflectionType = tab"
								>
									{{ tab }}
								</view>
							</view>

							<text v-if="validationError" class="error-tip">{{ validationError }}</text>

							<view class="input-group">
								<text class="input-label">反思标题</text>
								<input
									v-model="recordTitle"
									class="title-input"
									placeholder="请输入反思标题"
									maxlength="30"
								/>
							</view>
							
							<view class="input-group">
								<text class="input-label">反思类型</text>
								<view class="reflection-type-container">
									<input
										v-model="selectedStage"
										class="type-input"
										placeholder="选择或输入反思类型"
										@blur="showTypeOptions = false"
									/>
									<view class="dropdown-btn" @click="toggleTypeOptions">
										<text class="dropdown-icon">▼</text>
									</view>
									<view class="type-options" v-if="showTypeOptions">
										<view 
											v-for="(type, index) in reflectionStages" 
											:key="index"
											class="type-option"
											:class="{ 'selected': selectedStage === type }"
											@click="selectType(type)"
										>
											{{ type }}
										</view>
									</view>
								</view>
							</view>
							
							<view class="input-group">
								<text class="input-label">反思内容</text>
								<view class="content-input-container">
									<textarea
										v-model="recordContent"
										class="content-input"
										placeholder="请输入反思内容..."
										maxlength="2000"
									></textarea>
									<view class="content-tools">
										<view class="tool-btn" @click="addNumbering">
											<text class="tool-text">添加序号</text>
										</view>
										<view 
											class="upload-button" 
											@click="chooseImage"
											v-if="thoughtImages.length < 9"
										>
											<text class="upload-icon">+</text>
										</view>
									</view>
									<view class="image-preview" v-if="thoughtImages.length > 0">
										<view 
											v-for="(image, index) in thoughtImages" 
											:key="index" 
											class="image-preview-item"
										>
											<image 
												:src="image" 
												mode="aspectFill" 
												class="preview-image"
												@click="previewImage(index)"
											/>
											<text 
												class="delete-image" 
												@click.stop="deleteImage(index)"
											>×</text>
										</view>
									</view>
								</view>
							</view>
							
							<view class="input-group">
								<text class="input-label">满意程度</text>
								<slider
									min="1"
									max="5"
									:value="satisfactionScore"
									show-value
									@change="e => satisfactionScore = e.detail.value"
								/>
							</view>
						</template>
						
						<!-- 饮食记录模板 -->
						<template v-if="selectedType === '饮食记录'">
							<view class="input-group">
								<text class="input-label">餐型</text>
								<view class="reflection-type-container">
									<input
										:value="selectedStage"
										class="type-input"
										placeholder="选择或输入餐型"
										@blur="showTypeOptions = false"
										disabled
									/>
									<view class="dropdown-btn" @click="toggleTypeOptions">
										<text class="dropdown-icon">▼</text>
									</view>
									<view class="type-options" v-if="showTypeOptions">
										<view 
											v-for="(type, index) in foodStages" 
											:key="index"
											class="type-option"
											:class="{ 'selected3': selectedStage === type }"
											@click="selectType(type)"
										>
											{{ type }}
										</view>
									</view>
								</view>
							</view>
							<view class="input-group">
								<text class="input-label">食物</text>
								<input
									v-model="recordContent"
									class="title-input"
									placeholder="请输入食物名称"
									maxlength="30"
								/>
							</view>
							<view class="input-group">
								<text class="input-label">金额</text>
								<input
									v-model="amount"
									class="title-input"
									type="digit"
									placeholder="请输入金额"
								/>
							</view>
							<view class="input-group">
								<text class="input-label">维维会将本数据同步到财务账中！</text>
							</view>
						</template>
						
						<!-- 睡眠记录模板 -->
						<template v-if="selectedType === '睡眠记录'">
							<view class="input-group">
								<text class="input-label">点击提交即视为入睡，</text>
							</view>
							<view class="input-group">
								<text class="input-label">维维将尝试关闭您的手机。</text>
							</view>
							<view class="input-group">
								<text class="input-label">如果尝试关机失败，请您手动关机。</text>
							</view>
							<view class="input-group">
								<text class="input-label">维维会将您下次开机的时间视为醒来。</text>
							</view>
						</template>

						<!-- 运动记录模板 -->
						<template v-if="selectedType === '运动记录'">
							<view class="input-group" v-if="!lastExerciseRecord">
								<text class="input-label">运动类型</text>
								<input
									v-model="selectedStage"
									class="type-input"
									placeholder="选择或输入运动类型"
								/>
							</view>
							<view class="exercise-types" v-if="!lastExerciseRecord">
								<view 
									v-for="(type, index) in exerciseStages" 
									:key="index"
									class="exercise-type-tag"
									:class="{ 'selected': selectedStage === type }"
									@click="selectType(type)"
								>
									{{ type }}
								</view>
							</view>
							<view class="input-group" v-if="lastExerciseRecord">
								<text class="input-label">{{ lastExerciseRecord.subject }}中... {{ formatDuration(exerciseDurationSeconds) }}</text>
							</view>
						</template>
					</view>
					
					<view class="dialog-footer">
						<view class="button-group">
							<button class="cancel-btn" @click="closeDialog">取消</button>
							<button 
								class="submit-btn" 
								:class="submitBtnClass"
								:disabled="!canSubmit" 
								@click="submitRecord"
							>{{ selectedType === '运动记录' ? (lastExerciseRecord ? '结束' : '开始') : '提交' }}</button>
						</view>
					</view>
				</view>
			</popup>

			<!-- 添加快捷时间编辑弹窗 -->
			<popup :showOrNot="showQuickTimeEditor" @update:showOrNot="val => showQuickTimeEditor = val">
				<view class="quick-time-editor">
					<view class="editor-header">
						<text class="title">编辑快捷时间</text>
						<text class="close" @click="showQuickTimeEditor = 'hidden'">×</text>
					</view>
					
					<view class="editor-content">
						<view class="current-times">
							<view v-for="(item, index) in quickTimeList" :key="index" class="time-item">
								<text>{{ item.label }}</text>
								<text class="delete-btn" @click="deleteQuickTime(index)">×</text>
							</view>
						</view>
						
						<view class="add-time">
							<view class="input-wrapper">
								<view class="input-group">
									<input 
										type="number" 
										v-model="editingQuickTime.duration"
										class="time-input"
										placeholder="输入时长"
										@input="errorMessages.duration = ''"
									/>
									<text class="unit-text">分钟</text>
								</view>
								<text v-if="errorMessages.duration" class="error-text">{{ errorMessages.duration }}</text>
							</view>
							<view class="input-wrapper">
								<view class="input-group">
									<input 
										type="text" 
										v-model="editingQuickTime.label"
										class="label-input"
										placeholder="输入快捷标题"
										@input="errorMessages.label = ''"
									/>
								</view>
								<text v-if="errorMessages.label" class="error-text">{{ errorMessages.label }}</text>
							</view>
							<button class="add-btn" @click="addQuickTime">添加</button>
						</view>
					</view>
				</view>
			</popup>

			<!-- 添加日期快捷按钮编辑弹窗 -->
			<popup :showOrNot="showQuickDateEditor" @update:showOrNot="val => showQuickDateEditor = val">
				<view class="quick-date-editor">
					<view class="editor-header">
						<text class="title">编辑快捷日期</text>
						<text class="close" @click="showQuickDateEditor = 'hidden'">×</text>
					</view>
					
					<view class="editor-content">
						<view class="current-dates">
							<view v-for="(item, index) in quickDateList" :key="index" class="date-item">
								<text>{{ item.label }}</text>
								<text class="delete-btn" @click="deleteQuickDate(index)">×</text>
							</view>
						</view>
						
						<view class="add-date">
							<view class="input-wrapper">
								<view class="input-group">
									<input 
										type="number" 
										v-model="editingQuickDate.days"
										class="date-input"
										placeholder="输入天数"
										@input="quickDateErrorMessages.days = ''"
									/>
									<text class="unit-text">天</text>
								</view>
								<text v-if="quickDateErrorMessages.days" class="error-text">{{ quickDateErrorMessages.days }}</text>
							</view>
							<view class="input-wrapper">
								<view class="input-group">
									<input 
										type="text" 
										v-model="editingQuickDate.label"
										class="label-input"
										placeholder="输入快捷标题"
										@input="quickDateErrorMessages.label = ''"
									/>
								</view>
								<text v-if="quickDateErrorMessages.label" class="error-text">{{ quickDateErrorMessages.label }}</text>
							</view>
							<button class="add-btn" @click="addQuickDate">添加</button>
						</view>
					</view>
				</view>
			</popup>
			
			<!-- 记录详情弹窗 -->
			<record-detail-popup
				v-model:show="showRecordDetail"
				:record="selectedRecord"
				@delete="handleRecordDelete"
			/>

			<!-- 添加目标选择弹窗 -->
			<goal-selector-popup
				v-model:show="showGoalSelector"
				:currentGoalIds="selectedGoalIds"
				@select="handleGoalSelect"
				@new="handleNewGoal"
			/>
		</view>
	</statusBar>
</template>

<script setup>
	import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
	import {onShow} from '@dcloudio/uni-app'
	import { getUserId, getToken } from '../../utils/auth.js'
	
	// 添加缺失的响应式变量
	const studyType = ref('学习计划')
	const exerciseType = ref('')
	const runningDistance = ref('')
	const mealType = ref('')
	const sleepTime = ref('')
	const recordTitle = ref('')
	const selectedReflectionType = ref('小反思')
	const reflectionTypes = ['小反思', '日总结', '周总结', '月总结']
	const selectedGoalIds = ref([]) // 添加选中的目标ID数组
	const selectedGoals = ref([])
	const selectedStage = ref('')
	const recordType = ref('') 
	
	// 作业清单相关的变量和函数
	const homeworkSubject = ref('')
	const subjectPlaceholder = ref('请输入或等待自动推测学科')
	
	// 学科关键词映射
	const subjectKeywords = {
		'高等数学': ['数学', '代数', '几何', '函数', '方程', '微积分', '统计'],
		'大学语文': ['语文', '文言文', '古诗', '作文', '阅读理解'],
		'化学': ['化学', '元素', '分子', '反应', '化合物']
	}
	
	// 自动推测学科
	const predictSubject = (content) => {
		if (!content) return ''
		
		for (const [subject, keywords] of Object.entries(subjectKeywords)) {
			for (const keyword of keywords) {
				if (content.includes(keyword)) {
					return subject
				}
			}
		}
		return ''
	}
	
	// 作业内容输入处理
	const onHomeworkContentInput = (e) => {
		const content = e.detail.value
		const predictedSubject = predictSubject(content)
		if (predictedSubject && !homeworkSubject.value) {
			homeworkSubject.value = predictedSubject
			subjectPlaceholder.value = `推测学科：${predictedSubject}`
		}
	}
	
	// 学科输入处理
	const onSubjectInput = (e) => {
		homeworkSubject.value = e.detail.value
		subjectPlaceholder.value = '请输入或等待自动推测学科'
	}
	
	// 在 script setup 中添加获取今天日期的函数
	const getTodayDateTime = () => {
		const date = new Date()
		const year = date.getFullYear()
		const month = String(date.getMonth() + 1).padStart(2, '0')
		const day = String(date.getDate()).padStart(2, '0')
		const hours = String(date.getHours()).padStart(2, '0')
		const minutes = String(date.getMinutes()).padStart(2, '0')
		return `${year}-${month}-${day} ${hours}:${minutes}`
	}
	
	// 主类型
	const mainTypes = ['学习账', '思想账', '运动账', '财务账', '作息账', '自定义']
	
	// 主类型映射
	const typeMap = {
		'study': '学习账',
		'thought': '思想账',
		'sport': '运动账',
		'finance': '财务账',
		'diet': '作息账',
		'more': '其他'
	}
	
	// 子类型映射
	const subTypeMap = {
		'学习账': ['学习计划', '作业清单'],
		'思想账': ['想法随记', '反思总结'],
		'运动账': ['运动记录', '乐跑规划'],
		'财务账': ['支出', '收入'],
		'作息账': ['饮食记录', '睡眠记录'],
		'more': []
	}
	
	// 选中的索引
	const selectedIndex = ref(0)
	const selectedSubIndex = ref(0)
	
	// 弹窗相关的响应式变量
	const showPopup = ref(false)
	const recordContent = ref('')
	const amount = ref('')
	const duration = ref('')
	const startTime = ref(getTodayDateTime())
	const endTime = ref(getTodayDateTime())
	const urgencyLevel = ref(1)
	const importanceLevel = ref(1)
	const difficultyLevel = ref(1)
	const willingness = ref(1)
	
	// 添加定时器引用
	let timeUpdateTimer = null
	
	// 更新时间的函数
	const updateCurrentTime = () => {
		const newTimeIndices = getCurrentTimeIndices()
		startTimeArray.value = newTimeIndices
		endTimeArray.value = newTimeIndices
		startTime.value = getTodayDateTime()
		endTime.value = getTodayDateTime()
	}
	
	// 在组件挂载时启动定时器
	onMounted(() => {
		// 加载保存的快捷日期
		loadQuickDates()
		loadQuickTimes()
		
		// 添加获取近期记账和待办
		fetchRecentRecords()
		fetchTodoList()
		
		// 每秒更新近期记账显示
		recentRecordsTimer = setInterval(() => {
			// 强制更新近期记账的显示
			recentRecords.value = [...recentRecords.value]
		}, 1000)
		
		// 每分钟更新待办列表
		setInterval(() => {
			fetchTodoList()
		}, 60000)
		
		// 监听更新数据事件
		uni.$on('updateHomeData', () => {
			fetchRecentRecords() // 重新加载近期记账数据
			fetchTodoList() // 重新加载今日安排数据
		})
	})
	
	// 在组件卸载时清除定时器
	onUnmounted(() => {
		if (durationTimer) {
			clearInterval(durationTimer)
				durationTimer = null
		}
		if (recentRecordsTimer) {
			clearInterval(recentRecordsTimer)
			recentRecordsTimer = null
		}
		// 移除事件监听
		uni.$off('updateHomeData')
	})
	
	onShow(() => {
	    fetchRecentRecords()
	    fetchTodoList()
	})
	
	// 添加通用的登录检查函数
	const checkLogin = () => {
		if (!getToken()) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			});
			return false;
		}
		return true;
	};
	
	// 修改点击处理函数
	function study() {
		if (!checkLogin()) return;
		uni.navigateTo({
			url: '/pages/study/study'
		});
	}
	
	function idea() {
		if (!checkLogin()) return;
		uni.navigateTo({
			url: '/pages/idea/idea'
		});
	}
	
	function sport() {
		if (!checkLogin()) return;
		uni.navigateTo({
			url: '/pages/sport/sport'
		});
	}
	
	function finance() {
		if (!checkLogin()) return;
		uni.navigateTo({
			url: '/pages/finance/finance'
		});
	}
	
	function schedule() {
		if (!checkLogin()) return;
		uni.navigateTo({
			url: '/pages/schedule/schedule'
		});
	}
	
	function goal() {
		if (!checkLogin()) return;
		uni.navigateTo({
			url: '/pages/goal/goal'
		});
	}
	
	// 修改其他需要登录检查的函数
	const selectTag = (type, index) => {
		if (!checkLogin()) return;
		const mainType = typeMap[type]
		selectedIndex.value = mainTypes.indexOf(mainType)
		selectedSubIndex.value = index
		
		// 只在打开弹出层时更新一次时间
		if (type === 'study') {
			updateCurrentTime()
		}
		showPopup.value = 'show'
	}
	
	// 添加按钮颜色映射
	const buttonColorMap = {
		'学习账': '#99B7F5',
		'思想账': '#EC96B7',
		'运动账': '#FACC5B',
		'财务账': '#90EE90',
		'作息账': '#FF9966',
		'自定义': '#9966CC'
	}
	
	// 计算选中的类型
	const selectedType = computed(() => {
		const mainType = mainTypes[selectedIndex.value]
		const subTypes = subTypeMap[mainType]
		return subTypes ? subTypes[selectedSubIndex.value] : ''
	})
	
	// 添加错误提示计算属性
	const validationError = computed(() => {
		if (selectedType.value === '学习计划' || selectedType.value === '作业清单' || selectedType.value === '想法随记') {
			if (!recordTitle.value.trim()) {
				return '请输入标题'
			}
			if (!recordContent.value.trim()) {
				return '请输入内容'
			}
		}

		if (selectedType.value === '学习计划') {
			if (startTime.value === endTime.value) {
				return '请选择开始时间和结束时间'
			}
		}
		
		//财务账的特殊提示
		if (selectedType.value === '支出') {
			if (!recordContent.value.trim()) {
				return '请输入支出说明'
			}
			if (!recordType.value.trim()) {
				return '请选择或输入支出类型'
			}
			if (!amount.value.trim()) {
				return '请输入金额'
			}
			const amountNum = Number(amount.value)
			if (isNaN(amountNum) || amountNum <= 0) {
				return '请输入有效的金额'
			}
			// 检查小数位数
			if (amount.value.includes('.') && amount.value.split('.')[1].length > 2) {
				return '金额最多只能有两位小数'
			}
		}
		
		if (selectedType.value === '收入') {
			if (!recordContent.value.trim()) {
				return '请输入收入说明'
			}
			if (!recordType.value.trim()) {
				return '请选择或输入收入类型'
			}
			if (!amount.value.trim()) {
				return '请输入金额'
			}
			const amountNum = Number(amount.value)
			if (isNaN(amountNum) || amountNum <= 0) {
				return '请输入有效的金额'
			}
			// 检查小数位数
			if (amount.value.includes('.') && amount.value.split('.')[1].length > 2) {
				return '金额最多只能有两位小数'
			}
		}
		
		// 如果是饮食记录，检查餐型、食物名称和金额
		if (selectedType.value === '饮食记录') {
			if (!selectedStage.value) {
				return '请选择或输入餐型'
			}
			if (!recordContent.value.trim()) {
				return '请输入食物名称'
			}
			if (!amount.value.trim()) {
				return '请输入金额'
			}
			const amountNum = Number(amount.value)
			if (isNaN(amountNum) || amountNum <= 0) {
				return '请输入有效的金额'
			}
			// 检查小数位数
			if (amount.value.includes('.') && amount.value.split('.')[1].length > 2) {
				return '金额最多只能有两位小数'
			}
		}

		return ''
	})

	// 修改 canSubmit 计算属性
	const canSubmit = computed(() => {
		return !validationError.value // 如果没有错误信息则可以提交
	})
	
	// 修改 submitBtnClass 计算属性
	const submitBtnClass = computed(() => {
		const typeKeys = {
			'学习计划': 'study',
			'作业清单': 'study',
			'想法随记': 'thought',
			'反思总结': 'thought',
			'运动记录': 'sport',
			'乐跑规划': 'sport',
			'支出': 'finance',
			'收入': 'finance',
			'饮食记录': 'diet',
			'睡眠记录': 'diet'
		}
		return typeKeys[selectedType.value] || ''
	})
	
	// 在 script setup 中添加选中状态的变量
	const selectedQuickTime = ref(0) // 0表示未选中任何按钮
	
	// 添加一个变量来跟踪结束时间是否被手动修改过
	const endTimeManuallySet = ref(false)
	
	// 添加设置结束时间快捷按钮的函数
	const setQuickEndTime = (minutes) => {
		selectedQuickTime.value = minutes
		
		// 从开始时间计算结束时间
		const startDate = new Date(startTime.value)
		const endDate = new Date(startDate.getTime() + minutes * 60000)
		
		// 更新结束时间的值
		endTime.value = formatDateTime(endDate)
		
		// 更新结束时间选择器的索引
		const yearIndex = endTimeRangeArray.value[0].indexOf(String(endDate.getFullYear()))
		const monthIndex = endTimeRangeArray.value[1].indexOf(String(endDate.getMonth() + 1).padStart(2, '0'))
		const dayIndex = endTimeRangeArray.value[2].indexOf(String(endDate.getDate()).padStart(2, '0'))
		const hourIndex = endTimeRangeArray.value[3].indexOf(String(endDate.getHours()).padStart(2, '0'))
		const minuteIndex = endTimeRangeArray.value[4].indexOf(String(endDate.getMinutes()).padStart(2, '0'))
		
		endTimeArray.value = [yearIndex, monthIndex, dayIndex, hourIndex, minuteIndex]
	}
	
	// 修改 closeDialog 函数
	const closeDialog = () => {
		recordTitle.value = ''
		recordContent.value = ''
		startTime.value = getTodayDateTime()
		endTime.value = getTodayDateTime()
		startTimeArray.value = getCurrentTimeIndices()
		endTimeArray.value = getCurrentTimeIndices()
		urgencyLevel.value = 1
		importanceLevel.value = 1
		difficultyLevel.value = 1
		willingness.value = 1
		amount.value = ''
		duration.value = ''
		homeworkSubject.value = ''
		subjectPlaceholder.value = '请输入或等待自动推测学科'
		thoughtImages.value = []
		selectedEmotions.value = []
		selectedStage.value = ''
		selectedReflectionType.value = '小反思'
		showTypeOptions.value = false
		lastRecord.value='未查到上次开始运动数据...'
		guessType.value=''
		selectedGoal.value = null
		selectedGoalIds.value = []
		showGoalOptions.value = false
		selectedQuickDate.value = 0
		selectedQuickTime.value = 0
		if (durationTimer) {
			clearInterval(durationTimer)
			durationTimer = null
		}
		recordType.value = ''
		showOcr.value=false
		showPopup.value=false
		selectedStage.value = ''
		showTypeOptions.value = false
	}
	
	const submitRecord = async () => {
		if (!getUserId()) {
			uni.showToast({
				title: '请先登录',
				icon: 'none'
			})
			return
		}
		
		try {
			const db = uniCloud.databaseForJQL()
			// 准备基础数据
			const data = {
				user_id: getUserId(),
				type: selectedType.value,
				create_time: Date.now(),
				update_time: Date.now()
			}
			
			// 处理支出和收入记录
			if (selectedType.value === '支出' || selectedType.value === '收入') {
				// 验证必填字段
				if (!recordContent.value.trim()) {
					uni.showToast({
						title: `请输入${selectedType.value}说明`,
						icon: 'none'
					})
					return
				}
				
				if (!recordType.value.trim()) {
					uni.showToast({
						title: `请选择或输入${selectedType.value}类型`,
						icon: 'none'
					})
					return
				}
				
				if (!amount.value || isNaN(Number(amount.value)) || Number(amount.value) <= 0) {
					uni.showToast({
						title: '请输入有效金额',
						icon: 'none'
					})
					return
				}

				Object.assign(data, {
					content: recordContent.value.trim(),
					recordType: recordType.value.trim(), // 添加记录类型
					amount: Number(amount.value)
				})

				// 提交到 finance_records 集合
				await db.collection('finance_records').add(data)
				
				// 重置表单
				recordContent.value = ''
				recordType.value = ''
				amount.value = ''
				
				// 显示成功提示
				uni.showToast({
					title: '添加成功',
					icon: 'success'
				})
				
				// 关闭弹窗并刷新记录
				closeDialog()
				await fetchRecentRecords()
				return
			}

			// 只有学习计划和作业清单需要goal_ids
			if (selectedType.value === '学习计划' || selectedType.value === '作业清单') {
				data.goal_ids = selectedGoalIds.value
			}
			
			if(selectedType.value === '学习计划' || selectedType.value === '作业清单'|| selectedType.value === '想法随记'|| selectedType.value === '反思总结'){
				Object.assign(data, {
					title: recordTitle.value.trim(),
					content: recordContent.value.trim(),
				})
			}
			
			// 如果是想法随记，添加情绪标签
			if (selectedType.value === '想法随记') {
				Object.assign(data, {
					emotions: selectedEmotions.value
				})
			}

			// 如果是反思总结，添加反思阶段、类型和满意程度
			if (selectedType.value === '反思总结') {
				Object.assign(data, {
					reflection_type: selectedStage.value,  // 反思类型（如"学习心得"）
					stage: selectedReflectionType.value,  // 反思阶段（如"小反思"）
					satisfaction_score: satisfactionScore.value
				})
			}
			
			// 只有学习计划和作业清单需要添加时间和评分相关字段
			if (selectedType.value === '学习计划' || selectedType.value === '作业清单') {
				const startTimeStamp = new Date(startTime.value).getTime()
				const endTimeStamp = new Date(endTime.value).getTime()
				
				// 添加时间和评分字段
				Object.assign(data, {
					start_time: startTimeStamp,
					end_time: endTimeStamp,
					urgency_level: urgencyLevel.value,
					importance_level: importanceLevel.value,
					difficulty_level: difficultyLevel.value,
					willingness: willingness.value,
					status: 0, // 0-未完成
					goal_ids: selectedGoalIds.value // 添加目标ID数组
				})
				
				// 如果是作业清单，添加学科字段
				if (selectedType.value === '作业清单' && homeworkSubject.value) {
					data.subject = homeworkSubject.value
				}
			}
			
			//如果是运动记录
			if(selectedType.value === '运动记录') {
				if(!lastExerciseRecord.value) {
					// 开始运动
					Object.assign(data, {
						subject: selectedStage.value,
						status: 'start'
					})
					
					// 先提交数据
					await db.collection('sport_records').add(data)
					
					// 显示开始运动提示
					uni.showToast({
						title: '开始运动',
						icon: 'success'
					})
					
					// 关闭弹窗并重置表单
					closeDialog()
					
					// 刷新近期记账
					await fetchRecentRecords()
					return
				} else {
					// 结束运动：只更新原记录的状态
						await db.collection('sport_records')
							.where(`_id == '${lastExerciseRecord.value._id}'`)
							.update({
								status: 'end',
								end_time: Date.now(),
								duration: exerciseDurationSeconds.value
							})
						
					// 显示结束运动提示
					uni.showToast({
						title: '结束运动',
						icon: 'success'
					})
					
					// 清除运动记录和定时器
					lastExerciseRecord.value = null
					if (durationTimer) {
						clearInterval(durationTimer)
						durationTimer = null
					}
					
					// 关闭弹出层
					closeDialog()
					
					// 刷新近期记账
					await fetchRecentRecords()
					
					// 不需要创建新记录，直接返回
					return
				}
			}
			
			//如果是财务
			if( selectedType.value === '支出' || selectedType.value === '收入' ){
				data.content = recordContent.value.trim()
				data.amount = Number(amount.value)
				data.recordType=selectedStage.value;
			}
			
			//如果是饮食记录
			if( selectedType.value === '饮食记录' ){
				data.stage = selectedStage.value
				data.content = recordContent.value.trim()
				data.amount = Number(amount.value)
				// 同时添加到财务记录
				const financeData = {
					user_id: getUserId(),
					type: '支出',
					content: `${selectedStage.value}-${recordContent.value.trim()}`,
					recordType:'餐饮',
					amount: Number(amount.value),
					create_time: Date.now(),
					update_time: Date.now()
				}
				await db.collection('finance_records').add(financeData)
			}
			
			// 显示加载提示
			uni.showLoading({
				title: '提交中...'
			})
			
			// 提交数据到对应集合
			if (selectedType.value === '学习计划' || selectedType.value === '作业清单'){
				await db.collection('study_records').add(data)
			}
			else if(selectedType.value === '想法随记' || selectedType.value === '反思总结'){
				await db.collection('thought_records').add(data)
			}
			else if(selectedType.value === '运动记录'){
				await db.collection('sport_records').add(data)
			}
			else if(selectedType.value === '饮食记录' || selectedType.value === '睡眠记录'){
				await db.collection('health_records').add(data)
			}
			else if(selectedType.value === '支出' || selectedType.value === '收入'){
				await db.collection('finance_records').add(data)
			}
			
			// 隐藏加载提示
			uni.hideLoading()
			
			// 更新近期记账和待办
			await Promise.all([
				fetchRecentRecords(),
				fetchTodoList()
			])
			
			// 延迟显示成功提示，确保loading消失后再显示
			setTimeout(() => {
				// 如果是运动记录，使用特定的提示文案
				if (selectedType.value === '运动记录') {
					// 不需要显示通用的"提交成功"提示，因为已经在前面显示了"开始运动"或"结束运动"的提示
					closeDialog()
					return
				}
				
				// 其他类型的记录显示通用提示
				uni.showToast({
					title: '提交成功',
					icon: 'success',
					duration: 2000
				})
				// 关闭弹窗并重置表单
				closeDialog()
			}, 500)
			
			setTimeout(()=>{
				if(selectedType.value === '睡眠记录'){
					// 获取 module
					const xinhua = uni.requireNativePlugin("answer-xinhua");
					// 关机
					xinhua.showShutdown();
				}
			},500)
		} catch (e) {
			// 隐藏加载提示
			uni.hideLoading()
			
			console.error('提交记录失败:', e)
			uni.showToast({
				title: '添加失败，请重试',
				icon: 'error'
			})
		}
	}

	// 在 script setup 中添加新的计算属性
	const submitButtonStyle = computed(() => {
		return {}
	})
	
	// 在 script setup 中添加时间选择器相关的代码
	const generateTimeArray = () => {
		const years = []
		const months = []
		const days = []
		const hours = []
		const minutes = []
		
		const now = new Date()
		const currentYear = now.getFullYear()
		
		// 生成年份（当前年份和后两年）
		for (let i = 0; i < 3; i++) {
			years.push(currentYear + i)
		}
		
		// 生成月份
		for (let i = 1; i <= 12; i++) {
			months.push(String(i).padStart(2, '0'))
		}
		
		// 生成天数（默认31天）
		for (let i = 1; i <= 31; i++) {
			days.push(String(i).padStart(2, '0'))
		}
		
		// 生成小时
		for (let i = 0; i < 24; i++) {
			hours.push(String(i).padStart(2, '0'))
		}
		
		// 生成分钟
		for (let i = 0; i < 60; i++) {
			minutes.push(String(i).padStart(2, '0'))
		}
		
		return [years, months, days, hours, minutes]
	}

	// 添加获取当前时间数组索引的函数
	const getCurrentTimeIndices = () => {
		const now = new Date()
		const currentYear = now.getFullYear()
		const currentMonth = now.getMonth() + 1
		const currentDay = now.getDate()
		const currentHour = now.getHours()
		const currentMinute = now.getMinutes()
		
		// 计算年份索引（相对于当前年份）
		const yearIndex = 0  // 默认选择当前年份
		
		// 计算月份索引（月份从1开始）
		const monthIndex = currentMonth - 1
		
		// 计算日期索引（日期从1开始）
		const dayIndex = currentDay - 1
		
		// 小时和分钟索引就是它们的值
		const hourIndex = currentHour
		const minuteIndex = currentMinute
		
		return [yearIndex, monthIndex, dayIndex, hourIndex, minuteIndex]
	}

	const timeArray = ref([
		Array.from({ length: 10 }, (_, i) => String(new Date().getFullYear() + i)), // 年
		Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')), // 月
		Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0')), // 日
		Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')), // 时
		Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')) // 分
	])
	
	const startTimeArray = ref(getCurrentTimeIndices())
	const endTimeArray = ref(getCurrentTimeIndices())
	const endTimeRangeArray = ref([...timeArray.value])
	
	// 监听startTime和endTime的变化
	watch(() => startTime.value, (newVal) => {
		if (newVal) {
			const date = new Date(newVal)
			startTimeArray.value = [
				timeArray.value[0].indexOf(String(date.getFullYear())),
				timeArray.value[1].indexOf(String(date.getMonth() + 1).padStart(2, '0')),
				timeArray.value[2].indexOf(String(date.getDate()).padStart(2, '0')),
				timeArray.value[3].indexOf(String(date.getHours()).padStart(2, '0')),
				timeArray.value[4].indexOf(String(date.getMinutes()).padStart(2, '0'))
			]
		}
	})

	watch(() => endTime.value, (newVal) => {
		if (newVal) {
			const date = new Date(newVal)
			endTimeArray.value = [
				timeArray.value[0].indexOf(String(date.getFullYear())),
				timeArray.value[1].indexOf(String(date.getMonth() + 1).padStart(2, '0')),
				timeArray.value[2].indexOf(String(date.getDate()).padStart(2, '0')),
				timeArray.value[3].indexOf(String(date.getHours()).padStart(2, '0')),
				timeArray.value[4].indexOf(String(date.getMinutes()).padStart(2, '0'))
			]
		}
	})
	
	// 处理时间选择器列变化
	const onTimeColumnChange = (e) => {
		const { column, value } = e.detail
		const isStartTime = e.currentTarget.id === 'startTimePicker'
		const currentArray = isStartTime ? startTimeArray : endTimeArray
		const currentValue = [...currentArray.value]
		currentValue[column] = value
		currentArray.value = currentValue
	}
	
	// 处理开始时间变化（确认选择）
	const onStartTimeChange = (e) => {
		const indices = e.detail.value
		const selectedDate = new Date(
			Number(timeArray.value[0][indices[0]]),
			Number(timeArray.value[1][indices[1]]) - 1,
			Number(timeArray.value[2][indices[2]]),
			Number(timeArray.value[3][indices[3]]),
			Number(timeArray.value[4][indices[4]])
		)
		
		// 如果新的开始时间晚于当前结束时间，则调整结束时间
		if (selectedDate > new Date(endTime.value)) {
			const newEndDate = new Date(selectedDate.getTime() + 60000) // 加1分钟
			endTime.value = formatDateTime(newEndDate)
			endTimeArray.value = [
				timeArray.value[0].indexOf(String(newEndDate.getFullYear())),
				timeArray.value[1].indexOf(String(newEndDate.getMonth() + 1).padStart(2, '0')),
				timeArray.value[2].indexOf(String(newEndDate.getDate()).padStart(2, '0')),
				timeArray.value[3].indexOf(String(newEndDate.getHours()).padStart(2, '0')),
				timeArray.value[4].indexOf(String(newEndDate.getMinutes()).padStart(2, '0'))
			]
		}
		
		startTime.value = formatDateTime(selectedDate)
		startTimeArray.value = indices
		
		// 检查是否匹配任何快捷日期按钮
		checkDateMatchesQuickButton()
	}
	
	// 处理结束时间变化（确认选择）
	const onEndTimeChange = (e) => {
		const indices = e.detail.value
		const selectedDate = new Date(
			Number(timeArray.value[0][indices[0]]),
			Number(timeArray.value[1][indices[1]]) - 1,
			Number(timeArray.value[2][indices[2]]),
			Number(timeArray.value[3][indices[3]]),
			Number(timeArray.value[4][indices[4]])
		)
		
		// 如果结束时间小于开始时间，不允许选择
		if (selectedDate < new Date(startTime.value)) {
			// 恢复到之前的结束时间
			endTimeArray.value = [
				timeArray.value[0].indexOf(String(new Date(endTime.value).getFullYear())),
				timeArray.value[1].indexOf(String(new Date(endTime.value).getMonth() + 1).padStart(2, '0')),
				timeArray.value[2].indexOf(String(new Date(endTime.value).getDate()).padStart(2, '0')),
				timeArray.value[3].indexOf(String(new Date(endTime.value).getHours()).padStart(2, '0')),
				timeArray.value[4].indexOf(String(new Date(endTime.value).getMinutes()).padStart(2, '0'))
			]
			
			uni.showToast({
				title: '结束时间不能早于开始时间',
				icon: 'none'
			})
			return
		}
		
		endTime.value = formatDateTime(selectedDate)
		endTimeArray.value = indices
		endTimeManuallySet.value = true  // 标记结束时间已被手动修改
		
		// 检查是否匹配任何快捷时间按钮
		checkTimeMatchesQuickButton()
	}
	
	// 检查时间是否匹配快捷按钮
	const checkTimeMatchesQuickButton = () => {
		const start = new Date(startTime.value)
		const end = new Date(endTime.value)
		const diffMinutes = Math.round((end - start) / 60000)
		
		const matchingQuickTime = quickTimeList.value.find(item => item.duration === diffMinutes)
		selectedQuickTime.value = matchingQuickTime ? matchingQuickTime.duration : 0
	}
	
	// 检查日期是否匹配快捷按钮
	const checkDateMatchesQuickButton = () => {
		const start = new Date(startTime.value)
		const today = new Date()
		today.setHours(0, 0, 0, 0)
		start.setHours(0, 0, 0, 0)
		
		const diffDays = Math.round((start - today) / (1000 * 60 * 60 * 24))
		const matchingQuickDate = quickDateList.value.find(item => item.days === diffDays)
		selectedQuickDate.value = matchingQuickDate ? matchingQuickDate.days : 0
	}

	// 添加日期快捷按钮编辑相关的变量
	const showQuickDateEditor = ref('hidden')
	const editingQuickDate = ref({ days: '', label: '' })
	const quickDateErrorMessages = ref({
		days: '',
		label: ''
	})

	// 保存快捷日期到本地存储
	const saveQuickDates = () => {
		uni.setStorageSync('quickDates', quickDateList.value)
	}

	// 从本地存储加载快捷日期
	const loadQuickDates = () => {
		const savedDates = uni.getStorageSync('quickDates')
		if (savedDates) {
			quickDateList.value = savedDates
		}
	}

	// 添加快捷日期
	const addQuickDate = () => {
		// 重置错误信息
		quickDateErrorMessages.value = {
			days: '',
			label: ''
		}
		
		// 检查是否填写完整
		if (!editingQuickDate.value.days) {
			quickDateErrorMessages.value.days = '请输入天数'
			return
		}
		if (!editingQuickDate.value.label) {
			quickDateErrorMessages.value.label = '请输入标题'
			return
		}
		
		const days = parseInt(editingQuickDate.value.days)
		if (isNaN(days) || days < 0) {
			quickDateErrorMessages.value.days = '请输入有效的天数'
			return
		}
		
		// 检查是否已存在相同天数或相同标题的快捷日期
		const hasDuplicateDays = quickDateList.value.some(item => item.days === days)
		const hasDuplicateLabel = quickDateList.value.some(item => item.label === editingQuickDate.value.label)
		
		if (hasDuplicateDays) {
			quickDateErrorMessages.value.days = '已存在相同天数的快捷日期'
			return
		}
		
		if (hasDuplicateLabel) {
			quickDateErrorMessages.value.label = '已存在相同标题的快捷日期'
			return
		}
		
		quickDateList.value.push({
			days,
			label: editingQuickDate.value.label
		})
		
		// 按天数排序
		quickDateList.value.sort((a, b) => a.days - b.days)
		
		saveQuickDates()
		editingQuickDate.value = { days: '', label: '' }
		showQuickDateEditor.value = 'hidden'
		
		uni.showToast({
			title: '添加成功',
			icon: 'success'
		})
	}

	// 删除快捷日期
	const deleteQuickDate = (index) => {
		quickDateList.value.splice(index, 1)
		saveQuickDates()
	}

	// 在 script setup 中添加自定义快捷时间相关的变量和函数
	const quickTimeList = ref([
		{ duration: 30, label: '30分钟' },
		{ duration: 45, label: '45分钟' },
		{ duration: 60, label: '1小时' },
		{ duration: 120, label: '2小时' }
	])

	const showQuickTimeEditor = ref('hidden')
	const editingQuickTime = ref({ duration: '', label: '' })

	// 保存快捷时间到本地存储
	const saveQuickTimes = () => {
		uni.setStorageSync('quickTimes', quickTimeList.value)
	}

	// 从本地存储加载快捷时间
	const loadQuickTimes = () => {
		const savedTimes = uni.getStorageSync('quickTimes')
		if (savedTimes) {
			quickTimeList.value = savedTimes
		}
	}

	// 添加错误信息的响应式变量
	const errorMessages = ref({
		duration: '',
		label: ''
	})

	// 修改添加快捷时间的函数
	const addQuickTime = () => {
		// 重置错误信息
		errorMessages.value = {
			duration: '',
			label: ''
		}
		
		// 检查是否填写完整
		if (!editingQuickTime.value.duration) {
			errorMessages.value.duration = '请输入时长'
			return
		}
		if (!editingQuickTime.value.label) {
			errorMessages.value.label = '请输入标题'
			return
		}
		
		const duration = parseInt(editingQuickTime.value.duration)
		if (isNaN(duration) || duration <= 0) {
			errorMessages.value.duration = '请输入有效的时长'
			return
		}
		
		// 检查是否已存在相同时长或相同标题的快捷时间
		const hasDuplicateDuration = quickTimeList.value.some(item => item.duration === duration)
		const hasDuplicateLabel = quickTimeList.value.some(item => item.label === editingQuickTime.value.label)
		
		if (hasDuplicateDuration) {
			errorMessages.value.duration = '已存在相同时长的快捷时间'
			return
		}
		
		if (hasDuplicateLabel) {
			errorMessages.value.label = '已存在相同标题的快捷时间'
			return
		}
		
		quickTimeList.value.push({
			duration,
			label: editingQuickTime.value.label
		})
		
		// 按时长排序
		quickTimeList.value.sort((a, b) => a.duration - b.duration)
		
		saveQuickTimes()
		editingQuickTime.value = { duration: '', label: '' }
		showQuickTimeEditor.value = 'hidden'
		
		uni.showToast({
			title: '添加成功',
			icon: 'success'
		})
	}

	// 删除快捷时间
	const deleteQuickTime = (index) => {
		quickTimeList.value.splice(index, 1)
		saveQuickTimes()
	}

	// 在 script setup 中添加开始时间快捷按钮列表
	const quickDateList = ref([
		{ days: 0, label: '今天' },
		{ days: 1, label: '明天' },
		{ days: 2, label: '后天' },
		{ days: 3, label: '大后天' }
	])

	// 添加选中的快捷日期变量
	const selectedQuickDate = ref(0)

	// 在 script setup 中添加相关变量和函数
	const thoughtImages = ref([])
	const selectedEmotions = ref([])

	// 选择图片
	const chooseImage = async () => {
		try {
			const res = await uni.chooseImage({
				count: 9 - thoughtImages.value.length,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera']
			})
			
			thoughtImages.value.push(...res.tempFilePaths)
		} catch (e) {
			console.error('选择图片失败:', e)
		}
	}

	// 预览图片
	const previewImage = (index) => {
		// 使用 uni-app 的新窗体打开预览
		const urls = thoughtImages.value
		uni.navigateTo({
			url: `/pages/image-preview/image-preview?current=${index}&urls=${encodeURIComponent(JSON.stringify(urls))}`,
			animationType: 'fade-in'
		})
	}

	// 删除图片
	const deleteImage = (index) => {
		thoughtImages.value.splice(index, 1)
	}

	// 格式化日期时间
	const formatDateTime = (date) => {
		if (!date) return '请选择时间'
		
		// 如果传入的是字符串，尝试转换为Date对象
		const dateObj = typeof date === 'string' ? new Date(date) : date
		
		// 检查是否是有效的Date对象
		if (!(dateObj instanceof Date) || isNaN(dateObj)) {
			console.error('Invalid date:', date)
			return '无效的日期'
		}
		
		const year = dateObj.getFullYear()
		const month = String(dateObj.getMonth() + 1).padStart(2, '0')
		const day = String(dateObj.getDate()).padStart(2, '0')
		const hours = String(dateObj.getHours()).padStart(2, '0')
		const minutes = String(dateObj.getMinutes()).padStart(2, '0')
		return `${year}-${month}-${day} ${hours}:${minutes}`
	}

	// 设置快捷开始日期
	const setQuickStartDate = (days) => {
		selectedQuickDate.value = days
		const today = new Date()
		const targetDate = new Date(today)
		targetDate.setDate(today.getDate() + days)
		
		// 设置开始时间为目标日期的当前时间
		const startDate = new Date(targetDate)
		
		// 如果新的开始时间晚于当前结束时间，才调整结束时间
		if (startDate > new Date(endTime.value)) {
			const newEndDate = new Date(startDate.getTime() + 60000) // 加1分钟
			endTime.value = formatDateTime(newEndDate)
			endTimeArray.value = [
				timeArray.value[0].indexOf(String(newEndDate.getFullYear())),
				timeArray.value[1].indexOf(String(newEndDate.getMonth() + 1).padStart(2, '0')),
				timeArray.value[2].indexOf(String(newEndDate.getDate()).padStart(2, '0')),
				timeArray.value[3].indexOf(String(newEndDate.getHours()).padStart(2, '0')),
				timeArray.value[4].indexOf(String(newEndDate.getMinutes()).padStart(2, '0'))
			]
		}
		
		// 更新开始时间
		startTime.value = formatDateTime(startDate)
		startTimeArray.value = [
			timeArray.value[0].indexOf(String(startDate.getFullYear())),
			timeArray.value[1].indexOf(String(startDate.getMonth() + 1).padStart(2, '0')),
			timeArray.value[2].indexOf(String(startDate.getDate()).padStart(2, '0')),
			timeArray.value[3].indexOf(String(startDate.getHours()).padStart(2, '0')),
			timeArray.value[4].indexOf(String(startDate.getMinutes()).padStart(2, '0'))
		]
	}

	// stage
	const reflectionStages = [
		'刷题怪谈',
		'学习心得',
		'生活经验',
		'失败教训'
	]
	
	const showTypeOptions = ref(false)

	// 选择反思类型
	const selectType = (type) => {
		selectedStage.value = type  // 更新运动类型
		showTypeOptions.value = false  // 关闭下拉框
	}

	// 添加序号功能
	const addNumbering = () => {
		const content = recordContent.value
		const lines = content.split('\n')
		const lastLine = lines[lines.length - 1]
		
		// 如果最后一行是空行或不存在，直接添加序号1
		if (!lastLine) {
			recordContent.value += '1. '
			return
		}
		
		// 检查最后一行是否有序号格式（数字+点+空格）
		const match = lastLine.match(/^(\d+)\.\s/)
		if (match) {
			// 如果有序号，则加1
			const nextNumber = parseInt(match[1]) + 1
			recordContent.value += `\n${nextNumber}. `
		} else {
			// 如果没有序号，从1开始
			recordContent.value += '\n1. '
		}
	}

	// 在 script setup 中添加切换下拉框的函数
	const toggleTypeOptions = () => {
		showTypeOptions.value = !showTypeOptions.value
	}

	const satisfactionScore = ref(1)
	
	// 在 script setup 中添加运动相关的变量
	const lastRecord = ref("未查到上次开始运动数据...")

	// 在 script setup 中添加
	const recentRecords = ref([])

	// 获取近期记账
	const fetchRecentRecords = async () => {
		if (!getUserId()) {
			recentRecords.value = []
			return
		}
		
		try {
			const db = uniCloud.databaseForJQL()
			const collections = ['study_records', 'thought_records', 'sport_records', 'finance_records', 'health_records']
			const promises = collections.map(collection => {
				// 根据不同的集合获取不同的字段
				let query = db.collection(collection)
					.where(`user_id == '${getUserId()}'`)
					.field('_id, user_id, type, title, content, create_time, update_time, ' + 
						   // 学习记录特有字段
						   'subject, duration, start_time, end_time, studyType, ' +
						   'urgency_level, importance_level, difficulty_level, willingness, status, complete_time, goal_ids, ' +  // 添加 goal_ids
						   // 运动记录特有字段
						   'status, exerciseType, distance, calories, ' +
						   // 财务记录特有字段
						   'amount, recordType, ' +
						   // 作息记录特有字段
						   'sleepTime, wakeTime, sleepQuality, ' +
						   // 思想记录特有字段
						   'reflectionType, thoughtType, emotions, reflection_type, stage, ' +  // 添加 stage
						   // 其他可能的字段
						   'images, tags')
					.orderBy('create_time desc')
					.limit(3)
				return query.get()
			})
			
			const results = await Promise.all(promises)
			const allRecords = results.flatMap((result, index) => {
				// 如果是财务记录，过滤掉来自饮食记录的支出
				if (collections[index] === 'finance_records') {
					return result.data.filter(record => {
						// 检查是否是饮食记录生成的财务记录
						// 饮食记录生成的财务记录有以下特征：
						// 1. type 是 '支出'
						// 2. content 格式为 "餐型-食物"，其中餐型必须是：早餐、午餐、晚餐、夜宵
						const isDietRecord = record.type === '支出' && 
							/^(早餐|午餐|晚餐|夜宵)-/.test(record.content)
						// 返回非饮食记录生成的财务记录
						return !isDietRecord
					})
				}
				// 返回所有思想记录，包括反思总结
				if (collections[index] === 'thought_records') {
					return result.data
				}
				return result.data
			})
			
			// 按创建时间排序，取最新的10条
			recentRecords.value = allRecords
				.sort((a, b) => b.create_time - a.create_time)
				.slice(0, 10)
		} catch (e) {
			console.error('获取近期记账失败:', e)
		}
	}

	// 格式化反思总结记录
	const formatReflectionRecord = (record) => {
		return `${record.stage}-${record.reflection_type}-${record.title}`
	}

	// 格式化记录内容
	const formatRecordContent = (record) => {
		if (!record) return ''
		
		switch (record.type) {
			case '学习计划':
				return formatStudyPlanRecord(record)
			case '作业清单':
				return formatHomeworkRecord(record)
			case '想法随记':
				return formatThoughtRecord(record)
			case '反思总结':
				return formatReflectionRecord(record)
			case '运动记录':
				return formatSportRecord(record)
			case '支出':
			case '收入':
				return formatFinanceRecord(record)
			case '饮食记录':
				return formatDietRecord(record)
			case '睡眠记录':
				return formatSleepRecord(record)
			default:
				return record.content || ''
		}
	}

	// 格式化时间
	const formatRecordTime = (timestamp) => {
		if (!timestamp) return ''
		const date = new Date(timestamp)
		const now = new Date()
		
		// 如果是今天
		if (date.toDateString() === now.toDateString()) {
			return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
		}
		
		// 如果是昨天
		const yesterday = new Date(now)
		yesterday.setDate(now.getDate() - 1)
		if (date.toDateString() === yesterday.toDateString()) {
			return '昨天'
		}
		
		// 其他日期显示月日
		return `${date.getMonth() + 1}月${date.getDate()}日`
	}

	// 获取记录类型的样式类
	const getRecordClass = (record) => {
		if (!record) return ''
		
		switch (record.type) {
			case '学习计划':
			case '作业清单':
				return 'study'
			case '想法随记':
			case '反思总结':
				return 'thought'
			case '运动记录':  // 修改这里，统一使用 '运动记录'
				return 'sport'
			case '支出':
			case '收入':
				return 'finance'
			case '饮食记录':
			case '睡眠记录':
				return 'diet'
			default:
				return ''
		}
	}

	// 在组件挂载时获取数据
	onMounted(() => {
		// 加载保存的快捷日期
		loadQuickDates()
		loadQuickTimes()
		
		// 添加获取近期记账和待办
		fetchRecentRecords()
		fetchTodoList()
		
		// 每秒更新近期记账显示
		recentRecordsTimer = setInterval(() => {
			// 强制更新近期记账的显示
			recentRecords.value = [...recentRecords.value]
		}, 1000)
		
		// 每分钟更新待办列表
		setInterval(() => {
			fetchTodoList()
		}, 60000)
	})

	// 在 script setup 中添加
	const selectedFilters = ref(['study']) // 修改为只包含一个选中项,默认选中'study'

	// 修改筛选方法为单选
	const setFilter = (filter) => {
		selectedFilters.value = [filter] // 直接替换为新选中的选项
	}

	// 修改筛选后的记录列表计算属性
	const filteredRecords = computed(() => {
		// 如果没有选中任何筛选器,显示所有记录
		if (selectedFilters.value.length === 0) {
			return recentRecords.value
		}
		
		// 返回符合选中筛选条件的记录
		const filter = selectedFilters.value[0] // 只取第一个(唯一的)筛选条件
		return recentRecords.value.filter(record => {
			switch (filter) {
				case 'study':
					return record.type === '学习计划' || record.type === '作业清单'
				case 'thought':
					return record.type === '想法随记' || record.type === '反思总结'
				case 'sport':
					return record.type === '运动记录'
				case 'finance':
					return record.type === '支出' || record.type === '收入'
				case 'diet':
					return record.type === '饮食记录' || record.type === '睡眠记录'
				default:
					return false
			}
		})
	})

	// ... existing code ...

	// 在 script setup 中添加新的响应式变量
	const lastExerciseRecord = ref(null)
	const exerciseDuration = ref(0)

	// 添加格式化时长的计算属性
	const formatDuration = (duration) => {
		const hours = Math.floor(duration / 3600)
		const minutes = Math.floor((duration % 3600) / 60)
		const seconds = duration % 60
		
		if (hours > 0) {
			return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
		}
		return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
	}

	// 添加运动时长的响应式变量
	const exerciseDurationSeconds = ref(0)
	let durationTimer = null

	// 在 script setup 中添加
	let recentRecordsTimer = null

	// 在 script setup 中添加新的计算属性
	const todoList = ref([])

	// 在 script setup 中添加新的计算属性
	const filterLabels = ref({
		study: '学习',
		thought: '思想',
		sport: '运动',
		finance: '财务',
		diet: '作息',
		more: '其他'
	})

	// 在 script setup 中添加新的计算属性
	const activeTab = ref('records')

	// 在 script setup 中添加新的计算属性
	const formatTodoContent = (todo) => {
		// 如果是作业清单，直接返回"xxx作业"
		if (todo.subject) {
			return `${todo.subject}作业`
		}
		// 如果是学习计划，直接返回标题
		return todo.title
	}

	// 在 script setup 中添加新的计算属性
	const formatDeadline = (deadline) => {
		const now = new Date()
		const diff = new Date(deadline) - now
		if (diff < 0) {
			return '已过期'
		} else if (diff < 24 * 60 * 60 * 1000) {
			const hours = Math.floor(diff / (60 * 60 * 1000))
			return `剩余时间：${hours}小时`
		} else {
			const days = Math.floor(diff / (24 * 60 * 60 * 1000))
			return `剩余时间：${days}天`
		}
	}

	// 获取今日安排
	const fetchTodoList = async () => {
		if (!getUserId()) {
			todoList.value = []
			return
		}
		
		try {
			const db = uniCloud.databaseForJQL()
			const now = Date.now()
			
			// 获取所有未完成的任务（不管是否过期）
			const studyRecords = await db.collection('study_records')
				.where(`user_id == '${getUserId()}' && status == 0`)  // 只获取未完成的任务
				.orderBy('end_time asc')  // 按结束时间排序
				.get()
			
			todoList.value = studyRecords.data
		} catch (e) {
			console.error('获取今日安排失败:', e)
		}
	}

	// 结束运动的函数
	const endExercise = async () => {
		try {
			// ... existing end exercise logic ...
			
			// 结束运动后刷新数据
			fetchRecentRecords()
			fetchTodoList()
			
			// 其他操作
			lastExerciseRecord.value = null
			closeDialog()
		} catch (e) {
			console.error('结束运动失败:', e)
		}
	}

	// 在每个提交成功后添加刷新
	const handleSubmitSuccess = () => {
		// 刷新数据
		fetchRecentRecords()
		fetchTodoList()
		
		// 关闭弹窗
		showPopup.value = 'hidden'
		closeDialog()
		
		// 显示成功提示
		uni.showToast({
			title: '提交成功',
			icon: 'success'
		})
	}

	// 在所有提交操作成功后调用 handleSubmitSuccess
	// 例如在 submitRecord、endExercise 等函数的成功处理中调用

	// 修改格式化待办状态的函数
	const formatTodoStatus = (todo) => {
		const now = Date.now()
		const startTime = new Date(todo.start_time).getTime()
		const endTime = new Date(todo.end_time).getTime()
		
		if (now < startTime) {
			// 未开始，显示开始时间
			const date = new Date(startTime)
			const today = new Date()
			const hours = String(date.getHours()).padStart(2, '0')
			const minutes = String(date.getMinutes()).padStart(2, '0')
			const timeStr = `${hours}:${minutes}`
			
			// 计算日期差
			const diffDays = Math.floor((date - today) / (24 * 60 * 60 * 1000))
			
			// 判断是今天、明天、后天、大后天还是更远的日期
			if (date.toDateString() === today.toDateString()) {
				return {
					text: `${timeStr}开始`,
					status: 'not_started'
				}
			} else if (diffDays === 1) {
				return {
					text: `明天${timeStr}开始`,
					status: 'not_started'
				}
			} else if (diffDays === 2) {
				return {
					text: `后天${timeStr}开始`,
					status: 'not_started'
				}
			} else if (diffDays === 3) {
				return {
					text: `大后天${timeStr}开始`,
					status: 'not_started'
				}
			} else {
				// 如果是同一年同一月
				if (date.getFullYear() === today.getFullYear() && 
					date.getMonth() === today.getMonth()) {
					return {
						text: `${date.getDate()}日${timeStr}开始`,
						status: 'not_started'
					}
				}
				// 如果是不同月份
				return {
					text: `${date.getMonth() + 1}月${date.getDate()}日${timeStr}开始`,
					status: 'not_started'
				}
			}
		} else if (now >= startTime && now <= endTime) {
			// 进行中，显示截止时间
			const deadline = new Date(endTime)
			const today = new Date()
			const hours = String(deadline.getHours()).padStart(2, '0')
			const minutes = String(deadline.getMinutes()).padStart(2, '0')
			const timeStr = `${hours}:${minutes}`
			
			// 计算日期差
			today.setHours(0, 0, 0, 0)
			deadline.setHours(0, 0, 0, 0)
			const diffDays = Math.floor((deadline - today) / (24 * 60 * 60 * 1000))
			
			// 重置时间部分以便后续比较
			deadline.setHours(new Date(endTime).getHours())
			deadline.setMinutes(new Date(endTime).getMinutes())
			
			// 优先判断是否是明天、后天、大后天
			if (diffDays === 0) {
				return {
					text: `${timeStr}截止`,
					status: 'in_progress'
				}
			}
			if (diffDays === 1) {
				return {
					text: `明天${timeStr}截止`,
					status: 'in_progress'
				}
			}
			if (diffDays === 2) {
				return {
					text: `后天${timeStr}截止`,
					status: 'in_progress'
				}
			}
			if (diffDays === 3) {
				return {
					text: `大后天${timeStr}截止`,
					status: 'in_progress'
				}
			}
			
			// 如果不是明天、后天、大后天，再判断月份
			if (deadline.getFullYear() === today.getFullYear() && 
				deadline.getMonth() === today.getMonth()) {
				return {
					text: `${deadline.getDate()}日${timeStr}截止`,
					status: 'in_progress'
				}
			}
			
			// 最后才是不同月份的情况
			return {
				text: `${deadline.getMonth() + 1}月${deadline.getDate()}日${timeStr}截止`,
				status: 'in_progress'
			}
		} else if (now > endTime && todo.status === 0) {
			// 已过期且未完成，显示延误时间
			const delayMinutes = Math.floor((now - endTime) / (60 * 1000))
			let delayText = ''
			
			if (delayMinutes < 60) {
				delayText = `延误${delayMinutes}分钟`
			} else if (delayMinutes < 24 * 60) {
				const hours = Math.floor(delayMinutes / 60)
				delayText = `延误${hours}小时`
			} else {
				const days = Math.floor(delayMinutes / (24 * 60))
				delayText = `延误${days}天`
			}
			
			return {
				text: delayText,
				status: 'expired'
			}
		}
		
		return {
			text: '',
			status: ''
		}
	}

	// 添加完成待办的函数
	const completeTodo = async (todo) => {
		if (!checkLogin()) return;
		try {
			const db = uniCloud.databaseForJQL()
			await db.collection('study_records')
				.doc(todo._id)
				.update({
					status: 1,  // 1表示已完成
					complete_time: Date.now()
				})
			
			// 刷新待办列表
			fetchTodoList()
			// 刷新近期记账
			fetchRecentRecords()
			
			uni.showToast({
				title: '已完成',
				icon: 'success'
			})
		} catch (e) {
			console.error('完成待办失败:', e)
			uni.showToast({
				title: '操作失败',
				icon: 'error'
			})
		}
	}

	// 添加提前开始的函数
	const startEarly = async (todo) => {
		if (!checkLogin()) return;
		try {
			const db = uniCloud.databaseForJQL()
			await db.collection('study_records')
				.doc(todo._id)
				.update({
					start_time: Date.now()  // 更新开始时间为当前时间
				})
			
			// 刷新待办列表
			fetchTodoList()
			// 刷新近期账目
			fetchRecentRecords()
			
			uni.showToast({
				title: '已开始',
				icon: 'success'
			})
		} catch (e) {
			console.error('提前开始失败:', e)
			uni.showToast({
				title: '操作失败',
				icon: 'error'
			})
		}
	}

	// 修改为使用函数来处理标签切换
	const switchTab = (tab) => {
		activeTab.value = tab
		// 切换标签时刷新数据
		fetchRecentRecords()
		fetchTodoList()
	}

	// 添加处理结束运动的方法
	const handleEndExercise = async (record) => {
		if (!checkLogin()) return;
		try {
			const db = uniCloud.databaseForJQL()
			
			// 更新运动记录状态
			await db.collection('sport_records')
				.where(`_id == '${record._id}'`)
				.update({
					status: 'end',
					end_time: Date.now(),
					duration: Math.floor((Date.now() - record.create_time) / 1000)
				})
			
			// 显示成功提示
			uni.showToast({
				title: '运动已结束',
				icon: 'success'
			})
			
			// 刷新数据
			await fetchRecentRecords()
			
		} catch (e) {
			console.error('结束运动失败:', e)
			uni.showToast({
				title: '操作失败',
				icon: 'none'
			})
		}
	}

	// 添加处理查看更多点击的方法
	const handleMoreClick = () => {
		if (!checkLogin()) return;
		if (activeTab.value === 'records') {
			// 如果当前是近期记账标签，跳转到记录页面
			uni.navigateTo({
				url: '/pages/index/records'
			})
		} else if (activeTab.value === 'todos') {
			// 如果当前是今日安排标签，跳转到安排页面
			uni.switchTab({
				url: '/pages/plan/plan'
			})
		}
	}

	// 添加待办筛选相关的变量
	const todoFilterLabels = ref({
		in_progress: '进行中',
		not_started: '待开始',
		expired: '已延误'
	})
	
	const selectedTodoFilter = ref('in_progress') // 默认显示进行中的待办
	
	// 设置待办筛选
	const setTodoFilter = (filter) => {
		selectedTodoFilter.value = filter
	}
	
	// 过滤后的待办列表
	const filteredTodoList = computed(() => {
		const now = Date.now()
		
		let todos = todoList.value.filter(todo => {
			const startTime = new Date(todo.start_time).getTime()
			const endTime = new Date(todo.end_time).getTime()
			
			switch (selectedTodoFilter.value) {
				case 'in_progress':
					return now >= startTime && now <= endTime
				case 'not_started':
					return now < startTime
				case 'expired':
					return endTime < now && todo.status === 0 // 只显示已过期且未完成的任务
				default:
					return true
			}
		})
		
		// 如果是已延误标签，按截止时间距离当前时间的差值排序
		if (selectedTodoFilter.value === 'expired') {
			todos.sort((a, b) => {
				const timeA = new Date(a.end_time).getTime()
				const timeB = new Date(b.end_time).getTime()
				return timeB - timeA // 截止时间距离现在最近的排在前面
			})
		}
		
		return todos
	})

	// 添加延期完成的函数
	const delayComplete = async (todo) => {
		if (!checkLogin()) return;
		try {
			const db = uniCloud.databaseForJQL()
			await db.collection('study_records')
				.doc(todo._id)
				.update({
					status: 2,  // 2表示延期完成
					complete_time: Date.now()
				})
			
			// 刷新待办列表
			fetchTodoList()
			// 刷新近期记账
			fetchRecentRecords()
			
			uni.showToast({
				title: '已延期完成',
				icon: 'success'
			})
		} catch (e) {
			console.error('延期完成失败:', e)
			uni.showToast({
				title: '操作失败',
				icon: 'error'
			})
		}
	}

	const showAccountPopup = ref('hidden')

	// 处理标签点击事件
	const handleCardClick = (type, index) => {
		// 如果index为-1，说明是点击了整个卡片，不需要特殊处理
		if (index === -1) return;
	}
	const showOcr = ref(false)
	// 处理标签点击事件
	const handleTagClick = (type, index) => {
		showAccountPopup.value = 'hidden'; // 关闭弹出层
		
		// 根据类型设置选中的索引
		const mainType = typeMap[type];
		selectedIndex.value = mainTypes.indexOf(mainType)
		selectedSubIndex.value = index
		
		// 根据不同类型设置不同的默认值
		switch(type) {
			case 'study':
				if (index === 0) {
					// 学习计划
					studyType.value = '学习计划';
					showPopup.value = 'show';
					showOcr.value='true';
				} else {
					// 作业清单
					homeworkSubject.value = '';
					showPopup.value = 'show';
					showOcr.value='true';
				}
				break;
			case 'thought':
				if (index === 0) {
					// 想法随记
					recordTitle.value = '';
					recordContent.value = '';
					showPopup.value = 'show';
					showOcr.value='true';
				} else {
					// 反思总结
					selectedReflectionType.value = reflectionTypes[0];
					showPopup.value = 'show';
					showOcr.value='true';
				}
				break;
			case 'sport':
				if (index === 0) {
					// 运动记录
					exerciseType.value = '';
					showPopup.value = 'show';
				} else {
					// 乐跑规划
					runningDistance.value = '';
					showPopup.value = 'show';
				}
				break;
			case 'finance':
				if (index === 0) {
					// 支出
					amount.value = '';
					showPopup.value = 'show';
				} else {
					// 收入
					amount.value = '';
					showPopup.value = 'show';
				}
				break;
			case 'diet':
				if (index === 0) {
					// 饮食记录
					selectedStage.value = guessType.value; // 设置推断的餐型
					showPopup.value = 'show';
				} else {
					// 睡眠记录
					sleepTime.value = '';
					showPopup.value = 'show';
				}
				break;
		}
	}

	// 获取标签名称
	const getTagName = (type, index) => {
		const tagMap = {
			study: ['学习计划', '作业清单'],
			thought: ['想法随记', '反思总结'],
			sport: ['运动记录', '乐跑规划'],
			finance: ['支出', '收入'],
			diet: ['饮食记录', '睡眠记录']
		};
		return tagMap[type]?.[index] || '未知类型';
	}

	const handleAddClick = () => {
		showAccountPopup.value = 'show';
	}

	// 处理轮播图点击
	const handleSwiperClick = (index) => {
		if (index === 0) {
			uni.navigateTo({
				url: '/pages/about/about'
			})
		} else if (index === 1) {  // 重庆大学的图片
			// 直接使用相对路径
			const videoUrl = '/static/index/cqu_intro.mp4'
			uni.navigateTo({
				url: `/pages/video/video?src=${encodeURIComponent(videoUrl)}`,
				fail: (err) => {
					console.error('跳转失败:', err)
					uni.showToast({
						title: '视频加载失败',
						icon: 'none'
					})
				}
			})
		}
	}

	const swiperList = ref([
		'/static/banners/banner1.gif', // 多维账本介绍
		'/static/banners/banner2.png'
	])

	// 添加记录详情相关的变量
	const showRecordDetail = ref(false)
	const selectedRecord = ref(null)

	// 处理记录点击
	const handleRecordClick = (record) => {
		// 根据记录类型设置正确的标题
		let displayTitle = record.title
		if (!displayTitle) {
			if (record.type === '学习计划' || record.type === '作业清单') {
				displayTitle = record.subject ? `${record.subject}作业` : '学习计划'
			} else if (record.type === '想法随记') {
				displayTitle = record.reflectionType || '想法随记'
			} else if (record.type === '运动记录') {
				displayTitle = record.exerciseType ? `${record.exerciseType}记录` : '运动记录'
			} else if (record.type === '支出' || record.type === '收入') {
				displayTitle = record.recordType ? `${record.recordType}记录` : '财务记录'
			} else if (record.type === '饮食记录' || record.type === '睡眠记录') {
				displayTitle = record.type
			}
		}

		// 保留原始记录的所有字段，并根据记录类型添加必要的补充字段
		selectedRecord.value = {
			...record,  // 首先展开原始记录的所有字段
			title: displayTitle,
			type: record.type,  // 保持原始类型
			content: record.content || '',
			create_time: record.create_time || Date.now(),
			goal_ids: record.goal_ids || [] // 确保 goal_ids 字段存在且为数组
		}

		// 根据记录类型添加特定字段
		if (record.type === '学习计划' || record.type === '作业清单') {
			Object.assign(selectedRecord.value, {
				subject: record.subject || '',
				start_time: record.start_time || null,
				end_time: record.end_time || null,
				duration: record.duration || 0,
				urgency_level: record.urgency_level || 1,
				importance_level: record.importance_level || 1,
				difficulty_level: record.difficulty_level || 1,
				willingness: record.willingness || 1,
				status: record.status || 0,
				complete_time: record.complete_time || null  // 添加完成时间字段
			})
		} else if (record.type === '运动记录') {
			Object.assign(selectedRecord.value, {
				status: record.status || '',
					exerciseType: record.exerciseType || '',
					distance: record.distance || 0,
					calories: record.calories || 0,
					duration: record.duration || 0
			})
		} else if (record.type === '支出' || record.type === '收入') {
			Object.assign(selectedRecord.value, {
					amount: record.amount || 0,
					recordType: record.recordType || ''
			})
		} else if (record.type === '饮食记录' || record.type === '睡眠记录') {
			Object.assign(selectedRecord.value, {
					sleepTime: record.sleepTime || null,
					wakeTime: record.wakeTime || null,
					sleepQuality: record.sleepQuality || ''
			})
		} else if (record.type === '想法随记' || record.type === '反思总结') {
			Object.assign(selectedRecord.value, {
					reflectionType: record.reflectionType || '',
					thoughtType: record.thoughtType || '',
					emotions: record.emotions || [],
					stage: record.stage , 
					reflection_type: record.reflection_type
			})
		}

		showRecordDetail.value = true
	}

	// 处理记录删除
	const handleRecordDelete = async (record) => {
		try {
			const db = uniCloud.database()
			// 根据记录类型选择正确的集合
			const collection = getCollectionByType(record.type) || 'study_records'
			await db.collection(collection).doc(record._id).remove()
			
			// 刷新记录列表
			await fetchRecentRecords()
			
			uni.showToast({
				title: '删除成功',
				icon: 'success'
			})
		} catch (e) {
			console.error('删除记录失败:', e)
			uni.showToast({
				title: '删除失败',
				icon: 'error'
			})
		}
	}

	// 根据记录类型获取集合名
	const getCollectionByType = (type) => {
		const typeCollectionMap = {
			'学习计划': 'study_records',
			'作业清单': 'study_records',
			'想法随记': 'thought_records',
			'反思总结': 'thought_records',
			'运动记录': 'sport_records',
			'支出': 'finance_records',
			'收入': 'finance_records',
			'饮食记录': 'health_records',
			'睡眠记录': 'health_records'
		}
		return typeCollectionMap[type]
	}

	// 添加餐型推断函数
	const guessType = computed(() => {
		const now = new Date()
		const hours = now.getHours()
		
		if (hours >= 5 && hours < 10) {
			return '早餐'
		} else if (hours >= 10 && hours < 14) {
			return '午餐'
		} else if (hours >= 17 && hours < 22) {
			return '晚餐'
		} else {
			return '加餐'
		}
	})

	// 添加目标相关的变量
	const showGoalOptions = ref(false)
	const selectedGoal = ref(null)
	const userGoals = ref([])

	// 获取用户的目标列表
	const fetchUserGoals = async () => {
		if (!getUserId()) return
		
		try {
			const db = uniCloud.database()
			const { result } = await db.collection('future_goals')
				.where(`user_id == '${getUserId()}' && status == 0`) // 只获取进行中的目标
				.field('_id, title, description')
				.get()
			
			userGoals.value = result.data
		} catch (e) {
			console.error('获取目标列表失败:', e)
		}
	}

	// 选择目标
	const selectGoal = (goal) => {
		selectedGoal.value = goal
		showGoalOptions.value = false
	}

	// 清除选中的目标
	const clearSelectedGoal = () => {
		selectedGoal.value = null
		showGoalOptions.value = false
	}

	// 在组件挂载时获取目标列表
	onMounted(() => {
		fetchUserGoals()
		// ... existing code ...
	})

	// 添加目标选择相关的变量
	const showGoalSelector = ref(false)
	

	// 处理目标选择
	const handleGoalSelect = (goals) => {
		selectedGoalIds.value = goals.map(goal => goal._id)
		selectedGoals.value = goals
	}

	// 添加目标创建回调
	const goalCreatedCallback = ref(null)

	// 修改目标创建成功的处理
	const submitGoal = async () => {
		// ... existing code ...
		
		try {
			const db = uniCloud.database()
			const result = await db.collection('future_goals').add({
				user_id: getUserId(),
				title: newGoal.value.title.trim(),
				description: newGoal.value.description.trim(),
				target_date: newGoal.value.target_date,
				status: 0,
				create_time: Date.now(),
				update_time: Date.now()
			})
			
			uni.showToast({
				title: '添加成功',
				icon: 'success'
			})
			
			// 获取新创建的目标完整信息
			const { data } = await db.collection('future_goals')
				.doc(result.id)
				.get()
			
			const createdGoal = data[0]
			
			// 如果有回调，执行回调
			if (goalCreatedCallback.value) {
				goalCreatedCallback.value(createdGoal)
				goalCreatedCallback.value = null
			}
			
			// 重置表单
			newGoal.value = {
				title: '',
				description: '',
				target_date: ''
			}
			showAddGoal.value = false
			
			// 刷新目标列表
			fetchGoals()
		} catch (e) {
			console.error('添加目标失败:', e)
			uni.showToast({
				title: '添加失败',
				icon: 'none'
			})
		}
	}

	// 处理新建目标
	const handleNewGoal = () => {
		showGoalSelector.value = true
	}

	// 添加格式化绑定目标的函数
	const formatBoundGoals = (goalIds) => {
		if (!goalIds || goalIds.length === 0) return ''
		const goals = goalIds.map(id => {
			const goal = userGoals.value.find(g => g._id === id)
			return goal ? goal.title : ''
		}).filter(Boolean)
		return goals.join('、')
	}

	// 修改获取用户目标的函数，确保在组件挂载时调用
	// 确保在组件挂载和显示时都获取最新的目标列表
	onMounted(() => {
		fetchUserGoals()
	})

	onShow(() => {
		fetchUserGoals()
	})

	// 格式化学习计划记录
	const formatStudyPlanRecord = (record) => {
		return `${record.type}-${record.title}`
	}

	// 格式化作业清单记录
	const formatHomeworkRecord = (record) => {
		return `${record.subject}作业`
	}

	// 格式化想法随记记录
	const formatThoughtRecord = (record) => {
		return `${record.type}-${record.title}`
	}

	// 格式化运动记录
	const formatSportRecord = (record) => {
		if (record.status === 'start') {
			const duration = Math.floor((Date.now() - record.create_time) / 1000)
			const hours = Math.floor(duration / 3600)
			const minutes = Math.floor((duration % 3600) / 60)
			const seconds = duration % 60
			const timeStr = hours > 0 
				? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
				: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
			return `${record.subject}中... ${timeStr}`
		} else {
			const hours = Math.floor(record.duration / 3600)
			const minutes = Math.floor((record.duration % 3600) / 60)
			const seconds = record.duration % 60
			const timeStr = hours > 0 
				? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
				: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
			return `${record.subject} ${timeStr}`
		}
	}

	// 格式化财务记录
	const formatFinanceRecord = (record) => {
		if(record.recordType){
			return `${record.type}-${record.recordType}-${record.content}（${record.amount}元）`
		}
		else return `${record.type}-${record.content}（${record.amount}元）`
	}

	// 格式化饮食记录
	const formatDietRecord = (record) => {
		return `${record.stage || guessType.value}-${record.content} (${record.amount}元)`
	}

	// 格式化睡眠记录
	const formatSleepRecord = (record) => {
		return '入睡'
	}

	// 添加运动类型选项
	const exerciseStages = [
		'跑步',
		'游泳',
		'骑行',
		'健身',
		'篮球',
		'网球',
		'足球',
		'羽毛球',
		'乒乓球',
		'瑜伽',
		'舞蹈'
	]
	// 添加支出和收入类型相关的响应式变量
	const expenseTypes = ref(['餐饮', '交通', '购物', '娱乐', '医疗', '其他'])
	const incomeTypes = ref(['工资', '奖金', '投资', '兼职', '其他'])

	const handlePopupClose = () => {
		showPopup.value = false
		closeDialog()
	}

	// 恢复原有的餐型选择相关代码
	const foodStages = ['早餐', '午餐', '晚餐', '加餐']

	// 处理餐型选择
	const onMealTypeChange = (e) => {
		const index = e.detail.value
		selectedStage.value = foodStages[index]
	}
</script>
<style lang="scss" scoped>
	// 添加类型选择器样式
	.type-selector {
		margin-top: 10rpx;
	}

	.type-input {
		width: 100%;
		height: 80rpx;
		background: #F8F8F8;
		border-radius: 12rpx;
		padding: 0 20rpx;
		font-size: 28rpx;
		box-sizing: border-box;
		margin-bottom: 16rpx;
	}

	.quick-types {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin: 20rpx 0;  // 增加上下间距
	}

	.type-tag {
		padding: 12rpx 24rpx;  // 调整内边距
		border-radius: 30rpx;  // 增加圆角
		font-size: 26rpx;      // 调整字体大小
		background-color: #f5f5f5;
		color: #666;
		transition: all 0.3s;  // 添加过渡效果
		
		&.active {
			background-color: #e65d1a;  // 使用财务账本的主题色
			color: #fff;
		}
	}


// 全局样式，不加scoped，确保picker始终在最上层
::v-deep .uni-picker-container {
	z-index: 999999 !important;
}

	.container {
		padding: 30rpx;
	}

	// 轮播图样式
	.swiper {
		height: 300rpx;
		border-radius: 30rpx;
		overflow: hidden;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		
		.swiper-item {
			width: 100%;
			height: 100%;
			
			.swiper-item-image {
				width: 100%;
				height: 100%;
			}
		}
	}

	// 今日安排卡片样式
	.notice-card {
		position: relative;
		margin-top: 30rpx;
		background: linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 100%);
		border-radius: 30rpx;
		padding: 20rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		flex: 1;
		height: 400rpx; // 添加固定高度
		
		.filter-group {
			display: flex;
			flex-wrap: nowrap;
			gap: 10rpx;
			padding: 0 20rpx;
			margin-bottom: 20rpx;
			
			.filter-item {
				padding: 10rpx 10rpx;
				border-radius: 25rpx;
				font-weight: bold;
				font-size: 30rpx;
				background: rgba(255, 255, 255, 0.6);
				color: #666;
				transition: all 0.3s;
				
				&.active {
					color: #fff;
					font-weight: bold;
					box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
					
					// 近期记账的标签样式
					&.study {
						background: #3d5fc9;
					}
					
					&.thought {
						background: #d13d72;
					}
					
					&.sport {
						background: #e69b15;
					}
					
					&.finance {
						background: #e65d1a;
					}
					
					&.diet {
						background: #3eb83e;
					}
					
					&.more {
						background: #6a3cb5;
					}
					
					// 今日安排的标签样式
					&.in_progress {
						background: #e69b15;
					}
					
					&.not_started {
						background: #3d5fc9;
					}
					
					&.expired {
						background: #ff4d4f;
					}
				}
				
				&:active {
					transform: scale(0.95);
				}
			}
		}
	}

	.notice-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0 20rpx;
		margin-bottom: 20rpx;
	}

	.notice-title {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
	}

	.notice-more {
		font-size: 24rpx;
		color: #666;
		cursor: pointer;
		
		&:active {
			opacity: 0.8;
		}
	}

	.notice-scroll {
		height: 260rpx;
	}

	.notice-item {
		display: flex;
		align-items: center;
		padding: 20rpx;
		border-bottom: 1rpx solid rgba(255, 255, 255, 0.2);
		
		&:last-child {
			border-bottom: none;
		}
	}

	.notice-dot {
		width: 12rpx;
		height: 12rpx;
		border-radius: 50%;
		margin-right: 20rpx;
		
		&.study {
			background-color: #3d5fc9;  // 学习账本深色
		}
		
		&.thought {
			background-color: #d13d72;  // 思想账本深色
		}
		
		&.sport {
			background-color: #e69b15;  // 运动账本深色
		}
		
		&.finance {
			background-color: #e65d1a;  // 财务账本深色
		}
		
		&.diet {
			background-color: #3eb83e;  // 作息账本深色
		}
	}

	.notice-text {
		flex: 1;
		font-size: 28rpx;
		color: #333;
	}

	.notice-actions {
		display: flex;
		align-items: center;
		gap: 12rpx;
		
		.notice-time {
			font-size: 24rpx;
			color: #999;
		}
		
		.action-btn {
			min-width: 0;
			padding: 0 20rpx;
			height: 48rpx;
			line-height: 48rpx;
			font-size: 24rpx;
			border-radius: 24rpx;
			margin: 0;
			
			&.end-btn {
				background: #ff3b30;
				color: #fff;
				
				&:active {
					opacity: 0.8;
				}
			}
		}
	}

	// 弹窗样式
	.add-dialog {
		width: 100%;
		background: #FFF;
		border-radius: 20rpx;
		overflow: hidden;
		position: relative;
		box-sizing: border-box;
		
		.dialog-header {
			padding: 30rpx;
			display: flex;
			justify-content: space-between;
			align-items: center;
			border-bottom: 1rpx solid #EEE;
			box-sizing: border-box;
			height:100rpx;
			.title {
				font-size: 32rpx;
				font-weight: bold;
				color: #333;
			}
			
			.close {
				font-size: 40rpx;
				color: #999;
				padding: 10rpx;
			}
		}
		
		.dialog-content {
			padding: 30rpx;
			max-height: 60vh;
			overflow-y: auto;
			overflow-x: hidden;
			box-sizing: border-box;
			width: 100%;
			
			.input-group {
				margin-bottom: 20rpx;
				width: 100%;
				box-sizing: border-box;
				position: relative;
				display: flex;
				align-items: center;
				gap: 20rpx;
				
				.input-label {
					font-size: 28rpx;
					font-weight: bold;
					color: #333;
					white-space: nowrap;
					min-width: 140rpx;
				}
				
				.content-input {
					flex: 1;
					height: 200rpx;
					background: #F8F8F8;
					border-radius: 12rpx;
					padding: 20rpx;
					font-size: 28rpx;
					box-sizing: border-box;
				}
				
				.time-picker {
					flex: 1;
					background: #F8F8F8;
					border-radius: 12rpx;
					height: 80rpx;
					position: relative;
					overflow: hidden;
					
					.picker-text {
						line-height: 80rpx;
						padding: 0 20rpx;
						white-space: nowrap;
						overflow: hidden;
						text-overflow: ellipsis;
					}
				}
				
				slider {
					flex: 1;
				}
				
				.quick-time-buttons {
					width: 100%;
					margin-top: 10rpx;
				}
			}
			
			.amount-input,
			.duration-input {
				width: 100%;
				height: 80rpx;
				background: #F8F8F8;
				border-radius: 12rpx;
				padding: 0 20rpx;
				font-size: 28rpx;
				box-sizing: border-box;
			}
			
			.error-tip {
				color: #ff4d4f;
				font-size: 24rpx;
				text-align: center;
				padding: 4rpx 0 20rpx;
				display: block;
				width: 100%;
				box-sizing: border-box;
			}
		}
		
		.dialog-footer {
			padding: 30rpx;
			display: flex;
			border-top: 1rpx solid #EEE;
			
			.button-group {
				display: flex;
				flex-direction: row;
				gap: 20rpx;
				width: 100%;
			}
			
			button {
				flex: 1;
				height: 80rpx;
				line-height: 80rpx;
				border-radius: 40rpx;
				font-size: 32rpx;
				text-align: center;
			}
			
			.cancel-btn {
				background: #F5F5F5;
				color: #666;
				
				&:active {
					background: #E8E8E8;
				}
			}
			
			.submit-btn {
				color: #FFF;
				background-color: #999 !important;  // 默认颜色
				
				&.study {
					background-color: #3d5fc9 !important;
				}
				
				&.thought {
					background-color: #d13d72 !important;
				}
				
				&.sport {
					background-color: #e69b15 !important;
				}
				
				&.finance {
					background-color: #e65d1a !important;
				}
				
				&.diet {
					background-color: #3eb83e !important;
				}
				
				&.disabled {
					opacity: 0.6;
					cursor: not-allowed;
				}
			}
		}
	}

	// 账本类型网格样式
	.records-grid {
		margin-top: 30rpx;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap:30rpx;
	}

	.record-item {
		height:280rpx;
		padding: 25rpx;
		border-radius: 30rpx;
		display: flex;
		flex-direction: column;
		justify-content: flex-start;
		align-items: center;
		background: linear-gradient(135deg, var(--start-color) 0%, var(--end-color) 100%);
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		transition: all 0.3s;
		position: relative;
		overflow: hidden;
		box-sizing: border-box;
		
		&.study {
			--start-color: #7a9cf0;  // 学习账本-加深蓝色
			--end-color: #3d5fc9;
		}

		&.thought {
			--start-color: #e87aa0;  // 思想账本-加深粉色
			--end-color: #d13d72;
		}

		&.sport {
			--start-color: #f5b945;  // 运动账本-加深黄色
			--end-color: #e69b15;
		}

		&.finance {
			--start-color: #ff8547;  // 财务账本-使用原作息账本的橙色
			--end-color: #e65d1a;
		}

		&.diet {
			--start-color: #75e075;  // 作息账本-使用原财务账本的绿色
			--end-color: #3eb83e;
		}

		&.more {
			--start-color: #9370db;  // 自定义本-加深紫色
			--end-color: #6a3cb5;
		}

		&:active {
			transform: scale(0.98);
		}
		
		.record-item-text {
			font-size: 32rpx; // 稍微减小字体大小，原来是36rpx
			font-weight: bold;
			color: #FFF;
			text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
			margin-bottom: 20rpx; // 减小下边距，原来是30rpx
			align-self: flex-start;
		}

		.record-item-text-center {
			font-size: 32rpx; // 稍微减小字体大小，原来是36rpx
			font-weight: bold;
			color: #FFF;
			text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
			margin-bottom: 20rpx; // 减小下边距，原来是30rpx
			align-self: center;
		}

		.MoreAccount {
			font-size: 100rpx; // 减小字体大小，原来是120rpx
			font-weight: bold;
			color: #FFF;
			text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
			flex: 1;
			align-self: center;
		}

		.record-tags {
			display: flex;
			flex-direction: column;
			gap: 10rpx; // 减小间距，原来是20rpx
			width: 100%;
			align-items: center;
		}

		.record-tag {
			background: rgba(255, 255, 255, 0.9);
			padding: 12rpx 20rpx; // 减小上下内边距，原来是16rpx
			border-radius: 20rpx;
			font-size: 26rpx; // 稍微减小字体大小，原来是28rpx
			color: #666;
			box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
			transition: all 0.3s;
			width: 90%;
			text-align: center;

			&:active {
				transform: scale(0.95);
			}
		}
	}

	.submit-button {
		background: var(--end-color);  // 使用对应账本的深色作为提交按钮颜色
		&:active {
			background: var(--start-color);  // 点击时切换到浅色
		}
	}

	// 添加新的样式
	.time-picker {
		width: 100%;
		height: 80rpx;
		background: #F8F8F8;
		border-radius: 12rpx;
		padding: 0 20rpx;
		display: flex;
		align-items: center;
		box-sizing: border-box;
		
		.picker-text {
			font-size: 28rpx;
			color: #333;
		}
	}

	.input-group {
		margin-bottom: 30rpx;
		
		.input-label {
			display: block;
			margin-bottom: 10rpx;
			font-size: 28rpx;
			color: #333;
			font-weight: bold;
		}
		
		slider {
			margin: 20rpx 0;
		}
	}

	.quick-time-buttons {
		display: flex;
		gap: 10rpx;
		margin-top: 10rpx;
		flex-wrap: wrap;
		
		.quick-time-btn {
			background: #F0F0F0;
			padding: 10rpx 20rpx;
			border-radius: 30rpx;
			font-size: 24rpx;
			color: #666;
			transition: all 0.3s;
			
			&:active {
				background: #E0E0E0;
			}
			
			&.selected {
				color: #FFF;
				
				&.study {
					background-color: #3d5fc9 !important;
				}
				
				&.thought {
					background-color: #d13d72 !important;
				}
				
				&.sport {
					background-color: #e69b15 !important;
				}
				
				&.finance {
					background-color: #e65d1a !important;
				}
				
				&.diet {
					background-color: #3eb83e !important;
				}
				
				&.more {
					background-color: #6a3cb5 !important;
				}
			}
		}
	}

	.quick-time-edit-btn {
		background: #F0F0F0;
		padding: 10rpx 20rpx;
		border-radius: 30rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		
		.edit-icon {
			font-size: 24rpx;
			color: #666;
		}
	}

	.quick-time-editor {
		width: 100%;
		background: #FFF;
		border-radius: 20rpx;
		overflow: hidden;
		
		.editor-header {
			padding: 30rpx;
			display: flex;
			justify-content: space-between;
			align-items: center;
			border-bottom: 1rpx solid #EEE;
			
			.title {
			font-size: 32rpx;
			font-weight: bold;
				color: #333;
			}
			
			.close {
				font-size: 40rpx;
				color: #999;
				padding: 10rpx;
			}
		}
		
		.editor-content {
			padding: 30rpx;
			max-height: 60vh;
			overflow-y: auto;
			
			.current-times {
				margin-bottom: 30rpx;
				
				.time-item {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 20rpx;
					background: #F8F8F8;
					border-radius: 12rpx;
					margin-bottom: 10rpx;
					
					.delete-btn {
						color: #FF6B6B;
						font-size: 32rpx;
						padding: 0 10rpx;
						
						&:active {
							opacity: 0.8;
						}
					}
				}
			}
			
			.add-time {
				display: flex;
				gap: 20rpx;
				align-items: flex-start;
				flex-wrap: wrap;
				
				.input-wrapper {
					flex: 1;
					min-width: 200rpx;
					position: relative;
					margin-bottom: 40rpx;
					
					.input-group {
						display: flex;
						align-items: center;
						gap: 10rpx;
						background: #F8F8F8;
						border-radius: 12rpx;
						padding-right: 10rpx;
						
						.time-input,
						.label-input {
							flex: 1;
							height: 80rpx;
							background: transparent;
							padding: 0;
							font-size: 28rpx;
							border: none;
						}
						
						.unit-text {
							font-size: 28rpx;
							color: #666;
							padding: 0 10rpx;
							font-weight: bold;
						}
					}
					
					.error-text {
						position: absolute;
						left: 0;
						top: 90rpx;
						font-size: 24rpx;
						color: #FF6B6B;
						white-space: nowrap;
					}
				}
				
				.add-btn {
					width: 160rpx;
					height: 80rpx;
					background: #3d5fc9;
			color: #FFF;
					border-radius: 12rpx;
					font-size: 28rpx;
					border: none;
					padding: 0;
					line-height: 80rpx;
					text-align: center;
					flex-shrink: 0;
					
					&:active {
						opacity: 0.8;
					}
					
					&::after {
						border: none;
					}
				}
			}
		}
	}

	// 添加日期快捷按钮编辑弹窗样式
	.quick-date-editor {
		width: 100%;
		background: #FFF;
		border-radius: 20rpx;
		overflow: hidden;
		
		.editor-header {
			padding: 30rpx;
			display: flex;
			justify-content: space-between;
			align-items: center;
			border-bottom: 1rpx solid #EEE;
			
			.title {
				font-size: 32rpx;
				font-weight: bold;
				color: #333;
			}
			
			.close {
				font-size: 40rpx;
				color: #999;
				padding: 10rpx;
			}
		}
		
		.editor-content {
			padding: 30rpx;
			max-height: 60vh;
			overflow-y: auto;
			
			.current-dates {
				margin-bottom: 30rpx;
				
				.date-item {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 20rpx;
					background: #F8F8F8;
					border-radius: 12rpx;
					margin-bottom: 10rpx;
					
					.delete-btn {
						color: #FF6B6B;
						font-size: 32rpx;
						padding: 0 10rpx;
						
						&:active {
							opacity: 0.8;
						}
					}
				}
			}
			
			.add-date {
				display: flex;
				gap: 20rpx;
				align-items: flex-start;
				flex-wrap: wrap;
				
				.input-wrapper {
					flex: 1;
					min-width: 200rpx;
					position: relative;
					margin-bottom: 40rpx;
					
					.input-group {
						display: flex;
						align-items: center;
						gap: 10rpx;
						background: #F8F8F8;
						border-radius: 12rpx;
						padding-right: 10rpx;
						
						.date-input,
						.label-input {
							flex: 1;
							height: 80rpx;
							background: transparent;
							padding: 0;
							font-size: 28rpx;
							border: none;
						}
						
						.unit-text {
							font-size: 28rpx;
							color: #666;
							padding: 0 10rpx;
							font-weight: bold;
						}
					}
					
					.error-text {
						position: absolute;
						left: 0;
						top: 90rpx;
						font-size: 24rpx;
						color: #FF6B6B;
						white-space: nowrap;
					}
				}
				
				.add-btn {
					width: 160rpx;
					height: 80rpx;
					background: #3d5fc9;
					color: #FFF;
					border-radius: 12rpx;
					font-size: 28rpx;
					border: none;
					padding: 0;
					line-height: 80rpx;
					text-align: center;
					flex-shrink: 0;
					
					&:active {
						opacity: 0.8;
					}
					
					&::after {
						border: none;
					}
				}
			}
		}
	}

	.time-picker-container {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 10rpx;
	}

	.subject-input {
		flex: 1;
		height: 80rpx;
		background: #F8F8F8;
		border-radius: 12rpx;
		padding: 0 20rpx;
		font-size: 28rpx;
		box-sizing: border-box;
	}

	// 在 style 中添加标题输入框样式
	.title-input {
		flex: 1;
		height: 80rpx;
		background: #F8F8F8;
		border-radius: 12rpx;
		padding: 0 20rpx;
		font-size: 28rpx;
		box-sizing: border-box;
	}

	.add-dialog {
		.error-tip {
			color: #ff4d4f;
			font-size: 24rpx;
			text-align: center;
			padding: 4rpx 0 20rpx;
			display: block;
			width: 100%;
			box-sizing: border-box;
		}
	}

	// 添加情绪标签容器的样式
	.emotion-picker {
		width: 100%;
		box-sizing: border-box;
		
		.emotion-tags {
			display: flex;
			flex-wrap: wrap;
			gap: 20rpx;
			width: 100%;
			padding-right: 0; // 移除右侧多余的内边距
			box-sizing: border-box;
		}
		
		.emotion-tag {
			padding: 10rpx 20rpx;
			border-radius: 30rpx;
			font-size: 28rpx;
			background-color: #f5f5f5;
			color: #666;
			
			&.selected {
				background-color: #d13d72;
				color: #fff;
			}
		}
	}

	.upload-button {
		width: 60rpx;
		height: 60rpx;
		border: 2rpx dashed #999;
		border-radius: 12rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		
		.upload-icon {
			font-size: 60rpx;
			color: #999;
			font-weight: 300;
		}
		
		&:active {
			opacity: 0.8;
		}
	}

	.stage-picker {
		flex: 1;
		background: #F8F8F8;
		border-radius: 12rpx;
		height: 80rpx;
		position: relative;
		overflow: hidden;
		
		.picker-text {
			line-height: 80rpx;
			padding: 0 20rpx;
			font-size: 28rpx;
			color: #333;
		}
	}

	.content-input-container {
		width: 100%;
		
		.content-input {
			width: 100%;
			height: 200rpx;
			background: #F8F8F8;
			border-radius: 12rpx;
			padding: 20rpx;
			font-size: 28rpx;
			box-sizing: border-box;
		}
		
		.content-tools {
			display: flex !important;
			flex-direction: row !important;
			gap: 20rpx;
			margin-top: 20rpx;
			align-items: center;
			width: 100%;
			
			.tool-btn {
				display: flex;
				align-items: center;
				padding: 10rpx 30rpx;
				background: #F8F8F8;
				border-radius: 30rpx;
				
				.tool-text {
					font-size: 28rpx;
					color: #666;
				}
				
				&:active {
					opacity: 0.8;
				}
			}
			
			.upload-button {
				width: 60rpx;
				height: 60rpx;
				min-width: 60rpx;
				border: 2rpx dashed #999;
				border-radius: 12rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-left: 20rpx;
				
				.upload-icon {
					font-size: 60rpx;
					color: #999;
					font-weight: 300;
				}
				
				&:active {
					opacity: 0.8;
				}
			}
		}
		
		.image-preview {
			display: flex;
			flex-wrap: wrap;
			gap: 20rpx;
			margin-top: 20rpx;
			
			.image-preview-item {
				width: calc((100% - 40rpx) / 3);  // 每行三个图片，减去两个间隔的宽度
				position: relative;
				border-radius: 12rpx;
				overflow: hidden;
				aspect-ratio: 1;  // 保持正方形
				
				.preview-image {
					width: 100%;
					height: 100%;
					object-fit: cover;
				}
				
				.delete-image {
					position: absolute;
					top: 6rpx;
					right: 6rpx;
					width: 40rpx;
					height: 40rpx;
					background: rgba(0, 0, 0, 0.4);
					color: #fff;
					border-radius: 50%;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 32rpx;
					z-index: 2;
				}
			}
		}
	}

	// 添加样式
	.reflection-tabs {
		display: flex;
		justify-content: space-between;

		background: #F8F8F8;
		border-radius: 12rpx;
		padding: 10rpx;
		margin-bottom:15rpx;
		
		.tab-item {
			flex: 1;
			text-align: center;
			padding: 16rpx 0;
			font-size: 28rpx;
			color: #666;
			border-radius: 8rpx;
			transition: all 0.3s;
			
			&.active {
				background: #d13d72;
				color: #FFF;
			}
			
			&:active {
				opacity: 0.8;
			}
		}
	}

	.error-tip {
		color: #ff4d4f;
		font-size: 24rpx;
		text-align: center;
		padding: 4rpx 0 20rpx;
		display: block;
		width: 100%;
		box-sizing: border-box;
	}

	.reflection-type-container {
		position: relative;
		width: 100%;
		
		.type-input {
			width: 100%;
			height: 80rpx;
			background: #F8F8F8;
			border-radius: 12rpx;
			padding: 0 20rpx;
			font-size: 28rpx;
			box-sizing: border-box;
		}
		
		.dropdown-btn {
			position: absolute;
			right: 20rpx;
			top: 50%;
			transform: translateY(-50%);
			
			.dropdown-icon {
				font-size: 24rpx;
				color: #999;
			}
		}
		
		.type-options {
			position: absolute;
			top: 100%;
			left: 0;
			width: 100%;
			background: #fff;
			border-radius: 12rpx;
			box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.1);
			z-index: 100;
			margin-top: 8rpx;
			
			.type-option {
				padding: 20rpx;
				font-size: 28rpx;
				color: #333;
				border-bottom: 1rpx solid #eee;
				
				&:last-child {
					border-bottom: none;
				}
				
				&.selected3 {
					color: #007AFF;
				}
				
				&:active {
					background: #f5f5f5;
				}
			}
		}
	}

	.exercise-status {
		margin: 20rpx 0;
		padding: 20rpx;
		background-color: #f8f8f8;
		border-radius: 12rpx;
		
		.status-text {
			font-size: 28rpx;
			color: #666;
			text-align: center;
			display: block;
		}
	}

	// 添加全局样式，确保预览窗口在最顶层
	:deep(.uni-preview-mask),
	:deep(.uni-preview-image) {
		z-index: 9999999 !important;
	}

	.rating-group {
		margin: 20rpx 0;
		padding: 20rpx;
		background-color: #fff;
		border-radius: 12rpx;
	}

	.rating-label {
		font-size: 28rpx;
		color: #666;
		margin-bottom: 16rpx;
		display: block;
	}

	.rating-container {
		display: flex;
		gap: 20rpx;
	}

	.rating-item {
		width: 80rpx;
		height: 80rpx;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 12rpx;
		background-color: #f5f5f5;
		color: #999;
		font-size: 32rpx;
		transition: all 0.2s;
	}

	.rating-item.active {
		background-color: #007AFF;
		color: #fff;
	}

	.exercise-status {
		margin-top: 20rpx;
		font-size: 24rpx;
		color: #666;
	}

	.exercise-types {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin: 20rpx 30rpx;
		
		.exercise-type-tag {
			padding: 12rpx 24rpx;
			border-radius: 30rpx;
			font-size: 26rpx;
			background-color: #f5f5f5;
			color: #666;
			transition: all 0.3s;
			
			&:active {
				transform: scale(0.95);
			}
			
			&.selected {
				background-color: #e69b15;
				color: #fff;
			}
		}
	}

	.type-input {
		width: 100%;
		height: 80rpx;
		background: #F8F8F8;
		border-radius: 12rpx;
		padding: 0 20rpx;
		font-size: 28rpx;
		box-sizing: border-box;
	}

	.tab-buttons {
		display: flex;
		gap: 20rpx;
		
		.tab-button {
			font-size: 32rpx;
			color: #666;
			position: relative;
			padding-bottom: 6rpx;
			
			&.active {
				color: #333;
				font-weight: bold;
				
				&::after {
					content: '';
					position: absolute;
					bottom: 0;
					left: 0;
					width: 100%;
					height: 4rpx;
					background: #333;
					border-radius: 2rpx;
				}
			}
		}
	}

	.empty-tip {
		text-align: center;
		color: #999;
		font-size: 28rpx;
		padding: 40rpx 0;
	}

	.notice-status {
		display: flex;
		align-items: center;
		gap: 10rpx;
		
		.status-text {
			font-size: 24rpx;
			color: #666;  // 统一所有状态的文字颜色
			
			&.not_started,
			&.in_progress,
			&.expired {
				color: #666;
			}
		}
		
		.complete-btn,
		.start-early-btn,
		.delay-btn {
			font-size: 24rpx;
			padding: 4rpx 16rpx;
			border-radius: 20rpx;
			margin: 0;
			line-height: 1.5;
			
			&:active {
				opacity: 0.8;
			}
		}
		
		.complete-btn {
			background: #3d5fc9;
			color: #fff;
		}
		
		.start-early-btn {
			background: #e69b15;
			color: #fff;
		}
		
		.delay-btn {
			background: #ff4d4f;
			color: #fff;
		}
	}

	.add-button {
		position: absolute;
		right: calc(50% - 40rpx);
		bottom: -40rpx;
		width: 80rpx;
		height: 80rpx;
		background: linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%);
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.1);
		
		.add-icon {
			color: #fff;
			font-size: 48rpx;
			font-weight: bold;
		}
		
		&:active {
			transform: scale(0.95);
		}
	}

	.recent-records {
		margin-top: 20rpx;
		
		.record-item {
			background: rgba(255, 255, 255, 0.9);
			border-radius: 16rpx;
			padding: 20rpx;
			margin-bottom: 20rpx;
			display: flex;
			align-items: center;
			position: relative;
			
			&:active {
				opacity: 0.8;
			}
			
			.record-time {
				font-size: 24rpx;
				color: #999;
				margin-right: 20rpx;
			}
			
			.record-content {
				flex: 1;
				font-size: 28rpx;
				color: #333;
			}
			
			.record-type {
				font-size: 24rpx;
				padding: 4rpx 12rpx;
				border-radius: 8rpx;
				margin-right: 10rpx;
				
				&.学习 {
					background: rgba(64, 158, 255, 0.1);
					color: #409EFF;
				}
				
				&.思想 {
					background: rgba(103, 194, 58, 0.1);
					color: #67C23A;
				}
				
				&.运动 {
					background: rgba(230, 162, 60, 0.1);
					color: #E6A23C;
				}
				
				&.财务 {
					background: rgba(144, 147, 153, 0.1);
					color: #909399;
				}
				
				&.作息 {
					background: rgba(245, 108, 108, 0.1);
					color: #F56C6C;
				}
			}
			
			.arrow-right {
				width: 32rpx;
				height: 32rpx;
			}
		}
	}

	.goal-selector {
		position: relative;
		width: 100%;
		
		.selected-goal {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 20rpx;
			background-color: #f5f5f5;
			border-radius: 10rpx;
			
			.placeholder {
				color: #999;
			}
			
			.dropdown-icon {
				color: #666;
				font-size: 24rpx;
			}
		}
		
		.goal-options {
			position: absolute;
			top: 100%;
			left: 0;
			right: 0;
			background-color: #fff;
			border-radius: 10rpx;
			box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
			z-index: 100;
			max-height: 400rpx;
			overflow-y: auto;
			
			.goal-option {
				padding: 20rpx;
				border-bottom: 1rpx solid #eee;
				
				&:last-child {
					border-bottom: none;
				}
				
				&:active {
					background-color: #f5f5f5;
				}
			}
		}
	}

	/* 添加目标绑定相关样式 */
	.goal-binding {
		width: 100%;
		min-height: 80rpx;
		background: #f5f5f5;
		border-radius: 12rpx;
		padding: 10rpx 20rpx;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		
		.selected-goals {
			display: flex;
			flex-wrap: wrap;
			gap: 8rpx;
			color: #333;
			font-size: 28rpx;
		}
		
		.bind-goal {
			color: #999;
			font-size: 28rpx;
		}
		
		.change-goal {
			margin-left: 12rpx;
			color: #3d5fc9;
			font-size: 24rpx;
		}
	}

	.picker-input {
		width: 100%;
		height: 80rpx;
		line-height: 80rpx;
		padding: 0 20rpx;
		font-size: 28rpx;
		color: #333;
	}
</style>