<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
			// #ifdef APP-PLUS
			// 一键登录预登录，可以显著提高登录速度
			uni.preLogin({
				provider: 'univerify',
				success: (res) => {
					console.log('preLogin success:', res);
				},
				fail: (res) => {
					console.log('preLogin fail:', res);
				}
			})
			// 初始化推送服务
			this.initPush();
			// #endif
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		globalData: {
			
		},
		methods: {
			initPush() {
				// #ifdef APP-PLUS
				// 获取客户端推送标识
				plus.push.getClientInfo({
					success: function(info) {
						console.log('clientid: ' + info.clientid);
						// 存储clientId，用于后续服务器推送时使用
						uni.setStorageSync('pushClientId', info.clientid);
					},
					fail: function(err) {
						console.error('获取推送标识失败：', err);
					}
				});

				// 监听推送消息
				plus.push.addEventListener('receive', (msg) => {
					console.log('收到推送消息：', msg);
					// 处理透传消息
					if (msg.type === 'receive') {
						// 透传消息，自行处理
						if (msg.content) {
							try {
								const payload = JSON.parse(msg.content);
								// 根据payload的内容处理消息
								this.handlePushMessage(payload);
							} catch (e) {
								console.error('解析推送消息失败：', e);
							}
						}
					}
				});

				// 监听点击消息事件
				plus.push.addEventListener('click', (msg) => {
					console.log('点击推送消息：', msg);
					// 处理点击消息的逻辑
					this.handlePushClick(msg);
				});
				// #endif
			},

			handlePushMessage(payload) {
				// 处理推送消息的具体逻辑
				console.log('处理推送消息：', payload);
				// 可以根据payload的type字段来区分不同类型的消息
				switch(payload.type) {
					case 'notification':
						// 处理通知类消息
						uni.showToast({
							title: payload.title || '收到新消息',
							icon: 'none'
						});
						break;
					case 'custom':
						// 处理自定义消息
						break;
					default:
						console.log('未知消息类型：', payload.type);
				}
			},

			handlePushClick(msg) {
				// 处理点击消息的具体逻辑
				console.log('处理点击消息：', msg);
				try {
					const payload = JSON.parse(msg.payload);
					// 根据消息类型跳转到不同页面
					if (payload.page) {
						uni.navigateTo({
							url: payload.page
						});
					}
				} catch (e) {
					console.error('处理点击消息失败：', e);
				}
			}
		}
	}
</script>

<style>
	/* 字体：使用系统自带的 PingFang SC（如有），仓库未附带字体文件 */
	.title{
		font-family: 'PingFang SC';
		font-size:25px;
		font-weight: bold;
		margin:15px;
		text-align: center;
	}
	.subtitle{
		font-family: 'PingFang SC';
		font-size:20px;
		font-weight: bold;
		line-height: 30px;
	}
	.text{
		font-family: 'PingFang SC';
		font-size:20px;
		font-weight: normal;
		line-height: 30px;
	}
	/*icon*/
	.icon144{
		width:144px;
		height:144px;
	}
	/*常用按钮定位*/
	.back{
		position: fixed;
		width: 100rpx;
		height: 100rpx;
		top: 70rpx;
		left: 50rpx;
		border-radius: 21rpx;
		z-index:1000;
	}
	.plus{
		position: fixed;
		width: 100rpx;
		height: 100rpx;
		top: 70rpx;
		right: 50rpx;
		border-radius: 100rpx;
		z-index:1000;
	}
	.menu{
		position: fixed;
		width: 140rpx;
		height: 140rpx;
		top: 70rpx;
		right: 50rpx;
		border-radius: 100rpx;
		z-index:1000;
	}
	/*页面常用布局*/
	.bottom{
		width:100%;
		position: fixed;
		bottom:0;
		border-top: 5px solid #888;
	}
	/* 每个页面公共css */
	page {
		background-color: #F8F8F8;
	}
	
	/* 卡片通用样式 */
	.card {
		background: linear-gradient(135deg, #FFB6C1 0%, #FFC0CB 100%);
		border-radius: 50rpx;
		box-shadow: 0px 4px 5.3px 4px rgba(0, 0, 0, 0.43);
		padding: 40rpx;
		margin: 30rpx;
	}
</style>
