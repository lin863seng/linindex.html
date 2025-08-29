// 账号管理模块
class AccountManager {
    constructor() {
        this.accounts = this.loadAccounts();
        this.currentAccount = null;
        this.apiEndpoints = {
            wechat: {
                login: '/api/wechat/login',
                search: '/api/wechat/search',
                addFriend: '/api/wechat/add-friend',
                getProfile: '/api/wechat/profile'
            },
            douyin: {
                login: '/api/douyin/login',
                search: '/api/douyin/search',
                addFriend: '/api/douyin/add-friend',
                getProfile: '/api/douyin/profile'
            }
        };
        this.initializeEventListeners();
    }

    // 初始化事件监听器
    initializeEventListeners() {
        // 监听账号状态变化
        setInterval(() => {
            this.checkAccountsStatus();
        }, 30000); // 每30秒检查一次

        // 监听网络状态
        window.addEventListener('online', () => {
            this.handleNetworkChange(true);
        });

        window.addEventListener('offline', () => {
            this.handleNetworkChange(false);
        });
    }

    // 加载账号数据
    loadAccounts() {
        const saved = localStorage.getItem('friend_adder_accounts');
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error('Failed to parse saved accounts:', e);
            }
        }
        return [];
    }

    // 保存账号数据
    saveAccounts() {
        try {
            localStorage.setItem('friend_adder_accounts', JSON.stringify(this.accounts));
        } catch (e) {
            console.error('Failed to save accounts:', e);
        }
    }

    // 添加新账号
    async addAccount(platform, credentials) {
        try {
            // 验证输入
            if (!this.validateCredentials(platform, credentials)) {
                throw new Error('Invalid credentials');
            }

            // 尝试登录验证
            const loginResult = await this.attemptLogin(platform, credentials);
            
            if (!loginResult.success) {
                throw new Error(loginResult.error || 'Login failed');
            }

            // 创建账号对象
            const account = {
                id: this.generateAccountId(),
                platform: platform,
                username: credentials.username,
                nickname: loginResult.profile?.nickname || credentials.username,
                avatar: loginResult.profile?.avatar || '',
                status: 'online',
                health: 100,
                addedToday: 0,
                totalAdded: 0,
                lastActive: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }),
            createdAt: new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }),
                settings: {
                    maxDailyAdd: 100,
                    addInterval: 60, // 秒
                    autoNurturing: true,
                    riskLevel: 'medium'
                },
                tokens: {
                    accessToken: loginResult.accessToken,
                    refreshToken: loginResult.refreshToken,
                    expiresAt: loginResult.expiresAt
                }
            };

            this.accounts.push(account);
            this.saveAccounts();
            this.updateAccountsDisplay();

            return { success: true, account };
        } catch (error) {
            console.error('Failed to add account:', error);
            return { success: false, error: error.message };
        }
    }

    // 验证凭据
    validateCredentials(platform, credentials) {
        if (!credentials.username || !credentials.password) {
            return false;
        }

        // 平台特定验证
        switch (platform) {
            case 'wechat':
                // 微信用户名验证（手机号或微信号）
                return /^(1[3-9]\d{9}|[a-zA-Z][a-zA-Z0-9_-]{5,19})$/.test(credentials.username);
            case 'douyin':
                // 抖音用户名验证
                return /^[a-zA-Z0-9_.-]{4,30}$/.test(credentials.username);
            default:
                return false;
        }
    }

    // 尝试登录
    async attemptLogin(platform, credentials) {
        try {
            // 模拟API调用
            const response = await this.mockApiCall(this.apiEndpoints[platform].login, {
                username: credentials.username,
                password: credentials.password
            });

            if (response.success) {
                return {
                    success: true,
                    accessToken: response.data.accessToken,
                    refreshToken: response.data.refreshToken,
                    expiresAt: response.data.expiresAt,
                    profile: response.data.profile
                };
            } else {
                return {
                    success: false,
                    error: response.error
                };
            }
        } catch (error) {
            return {
                success: false,
                error: 'Network error or server unavailable'
            };
        }
    }

    // 模拟API调用（实际项目中应该是真实的API请求）
    async mockApiCall(endpoint, data) {
        return new Promise((resolve) => {
            setTimeout(() => {
                // 模拟不同的响应
                const success = Math.random() > 0.2; // 80%成功率
                
                if (success) {
                    resolve({
                        success: true,
                        data: {
                            accessToken: 'mock_access_token_' + Date.now(),
                            refreshToken: 'mock_refresh_token_' + Date.now(),
                            expiresAt: new Date(Date.now() + 7200000).toISOString(), // 2小时后过期
                            profile: {
                                nickname: '用户' + Math.floor(Math.random() * 1000),
                                avatar: 'https://via.placeholder.com/50x50'
                            }
                        }
                    });
                } else {
                    resolve({
                        success: false,
                        error: '用户名或密码错误'
                    });
                }
            }, 1000 + Math.random() * 2000); // 1-3秒延迟
        });
    }

    // 生成账号ID
    generateAccountId() {
        return 'acc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // 删除账号
    removeAccount(accountId) {
        const index = this.accounts.findIndex(acc => acc.id === accountId);
        if (index !== -1) {
            this.accounts.splice(index, 1);
            this.saveAccounts();
            this.updateAccountsDisplay();
            
            // 如果删除的是当前账号，清除当前账号
            if (this.currentAccount && this.currentAccount.id === accountId) {
                this.currentAccount = null;
            }
            
            return true;
        }
        return false;
    }

    // 切换当前账号
    switchAccount(accountId) {
        const account = this.accounts.find(acc => acc.id === accountId);
        if (account) {
            this.currentAccount = account;
            this.updateCurrentAccountDisplay();
            return true;
        }
        return false;
    }

    // 检查账号状态
    async checkAccountsStatus() {
        for (let account of this.accounts) {
            try {
                // 检查token是否过期
                if (this.isTokenExpired(account.tokens)) {
                    await this.refreshToken(account);
                }

                // 检查账号健康度
                await this.checkAccountHealth(account);
                
            } catch (error) {
                console.error(`Failed to check status for account ${account.id}:`, error);
                account.status = 'error';
            }
        }
        
        this.saveAccounts();
        this.updateAccountsDisplay();
    }

    // 检查token是否过期
    isTokenExpired(tokens) {
        if (!tokens.expiresAt) return true;
        return new Date(tokens.expiresAt) <= new Date();
    }

    // 刷新token
    async refreshToken(account) {
        try {
            const response = await this.mockApiCall('/api/refresh-token', {
                refreshToken: account.tokens.refreshToken
            });

            if (response.success) {
                account.tokens = {
                    accessToken: response.data.accessToken,
                    refreshToken: response.data.refreshToken,
                    expiresAt: response.data.expiresAt
                };
                account.status = 'online';
            } else {
                account.status = 'offline';
            }
        } catch (error) {
            account.status = 'error';
        }
    }

    // 检查账号健康度
    async checkAccountHealth(account) {
        // 基于多个因素计算健康度
        let health = 100;
        
        // 最近活跃度
        const lastActive = new Date(account.lastActive);
        const daysSinceActive = (Date.now() - lastActive.getTime()) / (1000 * 60 * 60 * 24);
        if (daysSinceActive > 7) health -= 20;
        else if (daysSinceActive > 3) health -= 10;
        
        // 添加频率
        if (account.addedToday > account.settings.maxDailyAdd * 0.8) {
            health -= 15;
        }
        
        // 随机因素（模拟平台检测）
        if (Math.random() < 0.1) {
            health -= Math.random() * 20;
        }
        
        account.health = Math.max(0, Math.min(100, health));
        
        // 根据健康度设置状态
        if (account.health < 30) {
            account.status = 'warning';
        } else if (account.health < 60) {
            account.status = 'limited';
        } else {
            account.status = 'online';
        }
    }

    // 处理网络状态变化
    handleNetworkChange(isOnline) {
        this.accounts.forEach(account => {
            if (!isOnline) {
                account.status = 'offline';
            }
        });
        this.updateAccountsDisplay();
    }

    // 更新账号显示
    updateAccountsDisplay() {
        const accountsList = document.getElementById('accountsList');
        if (!accountsList) return;

        accountsList.innerHTML = '';

        this.accounts.forEach(account => {
            const accountCard = this.createAccountCard(account);
            accountsList.appendChild(accountCard);
        });

        // 更新统计数据
        this.updateDashboardStats();
    }

    // 创建账号卡片
    createAccountCard(account) {
        const card = document.createElement('div');
        card.className = `account-card ${this.currentAccount && this.currentAccount.id === account.id ? 'active' : ''}`;
        
        const platformIcon = account.platform === 'wechat' ? 'fab fa-weixin' : 'fab fa-tiktok';
        const platformName = account.platform === 'wechat' ? '微信账号' : '抖音账号';
        
        let statusClass = 'status-offline';
        let statusText = '离线';
        
        switch (account.status) {
            case 'online':
                statusClass = 'status-online';
                statusText = '在线';
                break;
            case 'warning':
            case 'limited':
                statusClass = 'status-warning';
                statusText = '受限';
                break;
            case 'error':
                statusClass = 'status-offline';
                statusText = '错误';
                break;
        }

        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4><i class="${platformIcon}"></i> ${platformName}</h4>
                    <p>用户名: ${account.username}</p>
                    <p>昵称: ${account.nickname}</p>
                    <p>健康度: ${Math.round(account.health)}%</p>
                    <p>今日添加: ${account.addedToday}/${account.settings.maxDailyAdd}</p>
                </div>
                <div>
                    <span class="account-status ${statusClass}">${statusText}</span>
                    <div style="margin-top: 10px;">
                        <button class="btn btn-warning" style="padding: 5px 10px; font-size: 12px;" 
                                onclick="accountManager.switchAccount('${account.id}')">
                            ${this.currentAccount && this.currentAccount.id === account.id ? '当前' : '切换'}
                        </button>
                        <button class="btn btn-danger" style="padding: 5px 10px; font-size: 12px;" 
                                onclick="accountManager.confirmRemoveAccount('${account.id}')">
                            删除
                        </button>
                    </div>
                </div>
            </div>
            <div class="progress-bar" style="margin-top: 10px;">
                <div class="progress-fill" style="width: ${account.health}%; 
                     background: ${account.health > 70 ? '#28a745' : account.health > 40 ? '#ffc107' : '#dc3545'};"></div>
            </div>
        `;

        return card;
    }

    // 确认删除账号
    confirmRemoveAccount(accountId) {
        const account = this.accounts.find(acc => acc.id === accountId);
        if (account && confirm(`确定要删除账号 "${account.nickname}" 吗？此操作不可撤销。`)) {
            this.removeAccount(accountId);
        }
    }

    // 更新当前账号显示
    updateCurrentAccountDisplay() {
        // 更新UI中的当前账号信息
        this.updateAccountsDisplay();
        
        // 触发自定义事件
        window.dispatchEvent(new CustomEvent('currentAccountChanged', {
            detail: { account: this.currentAccount }
        }));
    }

    // 更新仪表板统计
    updateDashboardStats() {
        const totalAccounts = this.accounts.length;
        const activeAccounts = this.accounts.filter(acc => acc.status === 'online').length;
        const todayAdded = this.accounts.reduce((sum, acc) => sum + acc.addedToday, 0);
        const totalAdded = this.accounts.reduce((sum, acc) => sum + acc.totalAdded, 0);
        
        // 计算成功率
        const totalAttempts = totalAdded + Math.floor(totalAdded * 0.3); // 假设30%失败率
        const successRate = totalAttempts > 0 ? ((totalAdded / totalAttempts) * 100).toFixed(1) : 0;

        // 更新DOM元素
        const elements = {
            'totalAccounts': totalAccounts,
            'activeAccounts': activeAccounts,
            'todayAdded': todayAdded,
            'successRate': successRate + '%'
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
    }

    // 获取当前账号
    getCurrentAccount() {
        return this.currentAccount;
    }

    // 获取所有账号
    getAllAccounts() {
        return this.accounts;
    }

    // 获取指定平台的账号
    getAccountsByPlatform(platform) {
        return this.accounts.filter(acc => acc.platform === platform);
    }

    // 更新账号设置
    updateAccountSettings(accountId, settings) {
        const account = this.accounts.find(acc => acc.id === accountId);
        if (account) {
            account.settings = { ...account.settings, ...settings };
            this.saveAccounts();
            return true;
        }
        return false;
    }

    // 记录添加好友操作
    recordAddFriend(accountId, success = true) {
        const account = this.accounts.find(acc => acc.id === accountId);
        if (account) {
            if (success) {
                account.addedToday++;
                account.totalAdded++;
            }
            account.lastActive = new Date().toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
            this.saveAccounts();
            this.updateDashboardStats();
        }
    }

    // 重置每日计数（应该在每天0点调用）
    resetDailyCounters() {
        this.accounts.forEach(account => {
            account.addedToday = 0;
        });
        this.saveAccounts();
        this.updateDashboardStats();
    }
}

// 全局账号管理器实例
let accountManager;

// 初始化账号管理器
document.addEventListener('DOMContentLoaded', function() {
    accountManager = new AccountManager();
    
    // 每天0点重置计数器
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const msUntilMidnight = tomorrow.getTime() - now.getTime();
    
    setTimeout(() => {
        accountManager.resetDailyCounters();
        // 然后每24小时重置一次
        setInterval(() => {
            accountManager.resetDailyCounters();
        }, 24 * 60 * 60 * 1000);
    }, msUntilMidnight);
});

// 重写原有的添加账号函数
function addAccount() {
    const platform = document.getElementById('newAccountPlatform').value;
    const note = document.getElementById('newAccountNote').value;
    
    // 检查当前登录方式
    const isQRCodeLogin = document.getElementById('qrcodeLoginForm').classList.contains('active');
    
    let accountData = {};
    
    if (isQRCodeLogin) {
        // 扫码登录方式
        if (!window.qrcodeUserInfo) {
            alert('请先完成扫码登录');
            return;
        }
        
        accountData = {
            username: window.qrcodeUserInfo.username,
            nickname: window.qrcodeUserInfo.nickname,
            avatar: window.qrcodeUserInfo.avatar,
            loginMethod: 'qrcode',
            note: note || `扫码登录 - ${window.qrcodeUserInfo.nickname}`
        };
    } else {
        // 密码登录方式
        const username = document.getElementById('newAccountUsername').value;
        const password = document.getElementById('newAccountPassword').value;
        
        if (!username || !password) {
            alert('请填写完整的账号信息');
            return;
        }
        
        accountData = {
            username: username,
            password: password,
            loginMethod: 'password',
            note: note
        };
    }
    
    // 显示加载状态
    const addButton = event.target;
    const originalText = addButton.textContent;
    addButton.textContent = '添加中...';
    addButton.disabled = true;
    
    // 调用账号管理器添加账号
    accountManager.addAccount(platform, accountData).then(result => {
        if (result.success) {
            alert('账号添加成功！');
            closeAddAccountModal();
            
            // 清空表单（在closeAddAccountModal中的resetAddAccountForm会处理）
        } else {
            alert('账号添加失败: ' + result.error);
        }
    }).finally(() => {
        // 恢复按钮状态
        addButton.textContent = originalText;
        addButton.disabled = false;
    });
}

// 重写刷新账号状态函数
function refreshAccounts() {
    accountManager.checkAccountsStatus().then(() => {
        alert('账号状态已刷新');
    });
}