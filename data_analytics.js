// 数据分析模块
class DataAnalytics {
    constructor() {
        this.analyticsData = {
            totalAdded: 0,
            successfulAdds: 0,
            failedAdds: 0,
            successRate: 0,
            dailyStats: [],
            platformStats: {
                wechat: { total: 0, success: 0 },
                douyin: { total: 0, success: 0 }
            },
            userProfiles: {
                ageGroups: {
                    '18-25': 0,
                    '26-35': 0,
                    '36-45': 0,
                    '46+': 0
                },
                genderDistribution: {
                    male: 0,
                    female: 0,
                    unknown: 0
                },
                locationStats: {},
                interestTags: {}
            },
            timeAnalysis: {
                bestHours: [],
                bestDays: [],
                peakActivity: {}
            }
        };
        
        this.loadAnalyticsData();
        this.initializeEventListeners();
    }

    // 加载分析数据
    loadAnalyticsData() {
        const savedData = localStorage.getItem('analyticsData');
        if (savedData) {
            this.analyticsData = { ...this.analyticsData, ...JSON.parse(savedData) };
        }
        this.generateMockData(); // 生成模拟数据用于演示
    }

    // 保存分析数据
    saveAnalyticsData() {
        localStorage.setItem('analyticsData', JSON.stringify(this.analyticsData));
    }

    // 生成模拟数据
    generateMockData() {
        // 生成过去30天的数据
        const today = new Date();
        for (let i = 29; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = date.toISOString().split('T')[0];
            
            const dailyAdds = Math.floor(Math.random() * 50) + 10;
            const successRate = 0.6 + Math.random() * 0.3; // 60-90%成功率
            const successfulAdds = Math.floor(dailyAdds * successRate);
            
            this.analyticsData.dailyStats.push({
                date: dateStr,
                totalAdds: dailyAdds,
                successfulAdds: successfulAdds,
                failedAdds: dailyAdds - successfulAdds,
                successRate: successRate
            });
        }

        // 计算总体统计
        this.calculateOverallStats();
        
        // 生成用户画像数据
        this.generateUserProfileData();
        
        // 生成时间分析数据
        this.generateTimeAnalysisData();
    }

    // 计算总体统计
    calculateOverallStats() {
        this.analyticsData.totalAdded = this.analyticsData.dailyStats.reduce((sum, day) => sum + day.totalAdds, 0);
        this.analyticsData.successfulAdds = this.analyticsData.dailyStats.reduce((sum, day) => sum + day.successfulAdds, 0);
        this.analyticsData.failedAdds = this.analyticsData.totalAdded - this.analyticsData.successfulAdds;
        this.analyticsData.successRate = this.analyticsData.totalAdded > 0 ? 
            (this.analyticsData.successfulAdds / this.analyticsData.totalAdded) : 0;

        // 平台统计
        this.analyticsData.platformStats.wechat.total = Math.floor(this.analyticsData.totalAdded * 0.6);
        this.analyticsData.platformStats.wechat.success = Math.floor(this.analyticsData.platformStats.wechat.total * 0.75);
        this.analyticsData.platformStats.douyin.total = this.analyticsData.totalAdded - this.analyticsData.platformStats.wechat.total;
        this.analyticsData.platformStats.douyin.success = this.analyticsData.successfulAdds - this.analyticsData.platformStats.wechat.success;
    }

    // 生成用户画像数据
    generateUserProfileData() {
        const totalUsers = this.analyticsData.successfulAdds;
        
        // 年龄分布
        this.analyticsData.userProfiles.ageGroups['18-25'] = Math.floor(totalUsers * 0.3);
        this.analyticsData.userProfiles.ageGroups['26-35'] = Math.floor(totalUsers * 0.4);
        this.analyticsData.userProfiles.ageGroups['36-45'] = Math.floor(totalUsers * 0.2);
        this.analyticsData.userProfiles.ageGroups['46+'] = totalUsers - 
            this.analyticsData.userProfiles.ageGroups['18-25'] - 
            this.analyticsData.userProfiles.ageGroups['26-35'] - 
            this.analyticsData.userProfiles.ageGroups['36-45'];

        // 性别分布
        this.analyticsData.userProfiles.genderDistribution.female = Math.floor(totalUsers * 0.55);
        this.analyticsData.userProfiles.genderDistribution.male = Math.floor(totalUsers * 0.35);
        this.analyticsData.userProfiles.genderDistribution.unknown = totalUsers - 
            this.analyticsData.userProfiles.genderDistribution.female - 
            this.analyticsData.userProfiles.genderDistribution.male;

        // 地区分布
        const cities = ['北京', '上海', '广州', '深圳', '杭州', '成都', '武汉', '西安', '南京', '重庆'];
        cities.forEach(city => {
            this.analyticsData.userProfiles.locationStats[city] = Math.floor(Math.random() * totalUsers * 0.15);
        });

        // 兴趣标签
        const interests = ['美食', '旅游', '健身', '音乐', '电影', '读书', '摄影', '游戏', '时尚', '科技'];
        interests.forEach(interest => {
            this.analyticsData.userProfiles.interestTags[interest] = Math.floor(Math.random() * totalUsers * 0.3);
        });
    }

    // 生成时间分析数据
    generateTimeAnalysisData() {
        // 最佳添加时间（小时）
        this.analyticsData.timeAnalysis.bestHours = [
            { hour: 9, successRate: 0.85, count: 120 },
            { hour: 14, successRate: 0.82, count: 150 },
            { hour: 19, successRate: 0.88, count: 200 },
            { hour: 21, successRate: 0.79, count: 180 }
        ];

        // 最佳添加日期
        const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
        this.analyticsData.timeAnalysis.bestDays = days.map(day => ({
            day: day,
            successRate: 0.7 + Math.random() * 0.2,
            avgAdds: Math.floor(Math.random() * 30) + 20
        }));
    }

    // 记录添加好友结果
    recordAddResult(platform, success, userInfo = {}) {
        const today = new Date().toISOString().split('T')[0];
        let todayStats = this.analyticsData.dailyStats.find(stat => stat.date === today);
        
        if (!todayStats) {
            todayStats = {
                date: today,
                totalAdds: 0,
                successfulAdds: 0,
                failedAdds: 0,
                successRate: 0
            };
            this.analyticsData.dailyStats.push(todayStats);
        }

        todayStats.totalAdds++;
        if (success) {
            todayStats.successfulAdds++;
            this.updateUserProfile(userInfo);
        } else {
            todayStats.failedAdds++;
        }
        
        todayStats.successRate = todayStats.successfulAdds / todayStats.totalAdds;

        // 更新平台统计
        this.analyticsData.platformStats[platform].total++;
        if (success) {
            this.analyticsData.platformStats[platform].success++;
        }

        this.calculateOverallStats();
        this.saveAnalyticsData();
        this.emitAnalyticsUpdate();
    }

    // 更新用户画像
    updateUserProfile(userInfo) {
        if (userInfo.age) {
            const ageGroup = this.getAgeGroup(userInfo.age);
            this.analyticsData.userProfiles.ageGroups[ageGroup]++;
        }

        if (userInfo.gender) {
            this.analyticsData.userProfiles.genderDistribution[userInfo.gender]++;
        }

        if (userInfo.location) {
            this.analyticsData.userProfiles.locationStats[userInfo.location] = 
                (this.analyticsData.userProfiles.locationStats[userInfo.location] || 0) + 1;
        }

        if (userInfo.interests && Array.isArray(userInfo.interests)) {
            userInfo.interests.forEach(interest => {
                this.analyticsData.userProfiles.interestTags[interest] = 
                    (this.analyticsData.userProfiles.interestTags[interest] || 0) + 1;
            });
        }
    }

    // 获取年龄组
    getAgeGroup(age) {
        if (age <= 25) return '18-25';
        if (age <= 35) return '26-35';
        if (age <= 45) return '36-45';
        return '46+';
    }

    // 获取统计数据
    getAnalyticsData() {
        return this.analyticsData;
    }

    // 获取图表数据
    getChartData() {
        return {
            dailyTrend: this.getDailyTrendData(),
            successRateTrend: this.getSuccessRateTrendData(),
            platformComparison: this.getPlatformComparisonData(),
            ageDistribution: this.getAgeDistributionData(),
            genderDistribution: this.getGenderDistributionData(),
            locationDistribution: this.getLocationDistributionData(),
            interestDistribution: this.getInterestDistributionData(),
            timeAnalysis: this.getTimeAnalysisData()
        };
    }

    // 获取每日趋势数据
    getDailyTrendData() {
        return {
            labels: this.analyticsData.dailyStats.slice(-7).map(stat => {
                const date = new Date(stat.date);
                return `${date.getMonth() + 1}/${date.getDate()}`;
            }),
            datasets: [{
                label: '添加总数',
                data: this.analyticsData.dailyStats.slice(-7).map(stat => stat.totalAdds),
                borderColor: '#4CAF50',
                backgroundColor: 'rgba(76, 175, 80, 0.1)'
            }, {
                label: '成功添加',
                data: this.analyticsData.dailyStats.slice(-7).map(stat => stat.successfulAdds),
                borderColor: '#2196F3',
                backgroundColor: 'rgba(33, 150, 243, 0.1)'
            }]
        };
    }

    // 获取成功率趋势数据
    getSuccessRateTrendData() {
        return {
            labels: this.analyticsData.dailyStats.slice(-7).map(stat => {
                const date = new Date(stat.date);
                return `${date.getMonth() + 1}/${date.getDate()}`;
            }),
            datasets: [{
                label: '成功率 (%)',
                data: this.analyticsData.dailyStats.slice(-7).map(stat => (stat.successRate * 100).toFixed(1)),
                borderColor: '#FF9800',
                backgroundColor: 'rgba(255, 152, 0, 0.1)'
            }]
        };
    }

    // 获取平台对比数据
    getPlatformComparisonData() {
        return {
            labels: ['微信', '抖音'],
            datasets: [{
                label: '添加总数',
                data: [
                    this.analyticsData.platformStats.wechat.total,
                    this.analyticsData.platformStats.douyin.total
                ],
                backgroundColor: ['#4CAF50', '#FF5722']
            }, {
                label: '成功添加',
                data: [
                    this.analyticsData.platformStats.wechat.success,
                    this.analyticsData.platformStats.douyin.success
                ],
                backgroundColor: ['#2196F3', '#FF9800']
            }]
        };
    }

    // 获取年龄分布数据
    getAgeDistributionData() {
        return {
            labels: Object.keys(this.analyticsData.userProfiles.ageGroups),
            datasets: [{
                data: Object.values(this.analyticsData.userProfiles.ageGroups),
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0']
            }]
        };
    }

    // 获取性别分布数据
    getGenderDistributionData() {
        return {
            labels: ['女性', '男性', '未知'],
            datasets: [{
                data: [
                    this.analyticsData.userProfiles.genderDistribution.female,
                    this.analyticsData.userProfiles.genderDistribution.male,
                    this.analyticsData.userProfiles.genderDistribution.unknown
                ],
                backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56']
            }]
        };
    }

    // 获取地区分布数据
    getLocationDistributionData() {
        const sortedLocations = Object.entries(this.analyticsData.userProfiles.locationStats)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10);
        
        return {
            labels: sortedLocations.map(([location]) => location),
            datasets: [{
                data: sortedLocations.map(([, count]) => count),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
                    '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384'
                ]
            }]
        };
    }

    // 获取兴趣分布数据
    getInterestDistributionData() {
        const sortedInterests = Object.entries(this.analyticsData.userProfiles.interestTags)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10);
        
        return {
            labels: sortedInterests.map(([interest]) => interest),
            datasets: [{
                data: sortedInterests.map(([, count]) => count),
                backgroundColor: [
                    '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF',
                    '#FF9F40', '#FF6384', '#C9CBCF', '#4BC0C0', '#FF6384'
                ]
            }]
        };
    }

    // 获取时间分析数据
    getTimeAnalysisData() {
        return {
            bestHours: this.analyticsData.timeAnalysis.bestHours,
            bestDays: this.analyticsData.timeAnalysis.bestDays
        };
    }

    // 生成分析报告
    generateReport() {
        const data = this.analyticsData;
        const report = {
            summary: {
                totalAdded: data.totalAdded,
                successRate: (data.successRate * 100).toFixed(1) + '%',
                avgDailyAdds: Math.round(data.totalAdded / data.dailyStats.length),
                bestPlatform: data.platformStats.wechat.success > data.platformStats.douyin.success ? '微信' : '抖音'
            },
            insights: [],
            recommendations: []
        };

        // 生成洞察
        if (data.successRate > 0.8) {
            report.insights.push('添加成功率表现优秀，策略效果良好');
        } else if (data.successRate > 0.6) {
            report.insights.push('添加成功率中等，有优化空间');
        } else {
            report.insights.push('添加成功率较低，需要调整策略');
        }

        // 生成建议
        const bestHour = data.timeAnalysis.bestHours.reduce((best, current) => 
            current.successRate > best.successRate ? current : best
        );
        report.recommendations.push(`建议在${bestHour.hour}点进行添加操作，成功率最高`);

        const topAgeGroup = Object.entries(data.userProfiles.ageGroups)
            .reduce(([bestAge, bestCount], [age, count]) => 
                count > bestCount ? [age, count] : [bestAge, bestCount]
            );
        report.recommendations.push(`主要用户群体为${topAgeGroup[0]}岁，可针对性优化策略`);

        return report;
    }

    // 导出数据
    exportData(format = 'json') {
        const data = this.getAnalyticsData();
        
        if (format === 'csv') {
            return this.convertToCSV(data.dailyStats);
        }
        
        return JSON.stringify(data, null, 2);
    }

    // 转换为CSV格式
    convertToCSV(data) {
        const headers = ['日期', '添加总数', '成功添加', '失败添加', '成功率'];
        const rows = data.map(stat => [
            stat.date,
            stat.totalAdds,
            stat.successfulAdds,
            stat.failedAdds,
            (stat.successRate * 100).toFixed(2) + '%'
        ]);
        
        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    // 初始化事件监听
    initializeEventListeners() {
        // 监听添加好友事件
        document.addEventListener('friendAdded', (event) => {
            this.recordAddResult(event.detail.platform, event.detail.success, event.detail.userInfo);
        });
    }

    // 发送分析数据更新事件
    emitAnalyticsUpdate() {
        const event = new CustomEvent('analyticsUpdated', {
            detail: {
                data: this.analyticsData,
                chartData: this.getChartData()
            }
        });
        document.dispatchEvent(event);
    }

    // 重置数据
    resetData() {
        this.analyticsData = {
            totalAdded: 0,
            successfulAdds: 0,
            failedAdds: 0,
            successRate: 0,
            dailyStats: [],
            platformStats: {
                wechat: { total: 0, success: 0 },
                douyin: { total: 0, success: 0 }
            },
            userProfiles: {
                ageGroups: {
                    '18-25': 0,
                    '26-35': 0,
                    '36-45': 0,
                    '46+': 0
                },
                genderDistribution: {
                    male: 0,
                    female: 0,
                    unknown: 0
                },
                locationStats: {},
                interestTags: {}
            },
            timeAnalysis: {
                bestHours: [],
                bestDays: [],
                peakActivity: {}
            }
        };
        
        this.saveAnalyticsData();
        this.emitAnalyticsUpdate();
    }
}

// 创建全局实例
window.dataAnalytics = new DataAnalytics();

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataAnalytics;
}