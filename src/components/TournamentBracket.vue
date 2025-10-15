<template>
  <div class="tournament-bracket-container">


    <div 
      class="tournament-bracket"
      ref="bracketContainer"
      @mousedown="startDrag"
      @mousemove="onDrag"
      @mouseup="stopDrag"
      @mouseleave="stopDrag"
      @wheel="onWheel"
    >
      <div 
        class="bracket-content" 
        :style="{ 
          transform: `scale(${scale}) translate(${position.x}px, ${position.y}px)`,
          transformOrigin: '0 0'
        }"
      >
        <!-- 整合胜者组和败者组到同一个对阵树 -->
        <div class="tournament-combined-tree">
          <!-- 添加连接线容器 -->
          <div class="connection-lines"></div>
          
          <!-- 胜者组 -->
          <div class="winners-bracket">
            <h3 class="bracket-title bracket-title-left">胜者组</h3>
            <!-- 第一轮标签 -->
            <div class="second-round-label">胜者组第一轮（16进8）</div>
            <!-- 第二轮标签 -->
            <div class="third-round-label">胜者组第二轮（8进4）</div>
            <!-- 第三轮标签 -->
            <div class="fourth-round-label">胜者组第三轮（4进2）</div>
            <!-- 第四轮标签 -->
            <div class="fifth-round-label">胜者组第四轮（2进1）</div>
            <div class="battle-tree">
              <ul>
                <!-- 冠军 -->
                <li>
                  <div class="member champion">胜者组冠军</div>
                  <ul>
                    <!-- 决赛 -->
                    <li>
                      <ul>
                        <!-- 半决赛1 -->
                        <li>
                          <div class="member">半决赛1</div>
                          <ul>
                            <!-- 四分之一决赛1 -->
                            <li>
                              <div class="member">胜者1</div>
                              <ul>
                                <!-- 八分之一决赛1 -->
                                <li>
                                  <div class="member">胜者1</div>
                                  <ul>
                                    <!-- 十六分之一决赛1 -->
                                    <li>
                                      <div class="member">胜者1</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="1">选手1</div></li>
                                        <li><div class="member vertical-text" data-player-id="2">选手2</div></li>
                                      </ul>
                                    </li>
                                    <!-- 十六分之一决赛2 -->
                                    <li>
                                      <div class="member">胜者2</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="3">选手3</div></li>
                                        <li><div class="member vertical-text" data-player-id="4">选手4</div></li>
                                      </ul>
                                    </li>
                                  </ul>
                                </li>
                                <!-- 八分之一决赛2 -->
                                <li>
                                  <div class="member">胜者3</div>
                                  <ul>
                                    <!-- 十六分之一决赛3 -->
                                    <li>
                                      <div class="member">胜者3</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="5">选手5</div></li>
                                        <li><div class="member vertical-text" data-player-id="6">选手6</div></li>
                                      </ul>
                                    </li>
                                    <!-- 十六分之一决赛4 -->
                                    <li>
                                      <div class="member">胜者4</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="7">选手7</div></li>
                                        <li><div class="member vertical-text" data-player-id="8">选手8</div></li>
                                      </ul>
                                    </li>
                                  </ul>
                                </li>
                              </ul>
                            </li>
                            <!-- 四分之一决赛2 -->
                            <li>
                              <div class="member">胜者5</div>
                              <ul>
                                <!-- 八分之一决赛3 -->
                                <li>
                                  <div class="member">胜者5</div>
                                  <ul>
                                    <!-- 十六分之一决赛5 -->
                                    <li>
                                      <div class="member">胜者5</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="9">选手9</div></li>
                                        <li><div class="member vertical-text" data-player-id="10">选手10</div></li>
                                      </ul>
                                    </li>
                                    <!-- 十六分之一决赛6 -->
                                    <li>
                                      <div class="member">胜者6</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="11">选手11</div></li>
                                        <li><div class="member vertical-text" data-player-id="12">选手12</div></li>
                                      </ul>
                                    </li>
                                  </ul>
                                </li>
                                <!-- 八分之一决赛4 -->
                                <li>
                                  <div class="member">胜者7</div>
                                  <ul>
                                    <!-- 十六分之一决赛7 -->
                                    <li>
                                      <div class="member">胜者7</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="13">选手13</div></li>
                                        <li><div class="member vertical-text" data-player-id="14">选手14</div></li>
                                      </ul>
                                    </li>
                                    <!-- 十六分之一决赛8 -->
                                    <li>
                                      <div class="member">胜者8</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="15">选手15</div></li>
                                        <li><div class="member vertical-text" data-player-id="16">选手16</div></li>
                                      </ul>
                                    </li>
                                  </ul>
                                </li>
                              </ul>
                            </li>
                          </ul>
                        </li>
                        <!-- 半决赛2 -->
                        <li>
                          <div class="member">半决赛2</div>
                          <ul>
                            <!-- 四分之一决赛3 -->
                            <li>
                              <div class="member">胜者9</div>
                              <ul>
                                <!-- 八分之一决赛5 -->
                                <li>
                                  <div class="member">胜者9</div>
                                  <ul>
                                    <!-- 十六分之一决赛9 -->
                                    <li>
                                      <div class="member">胜者9</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="17">选手17</div></li>
                                        <li><div class="member vertical-text" data-player-id="18">选手18</div></li>
                                      </ul>
                                    </li>
                                    <!-- 十六分之一决赛10 -->
                                    <li>
                                      <div class="member">胜者10</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="19">选手19</div></li>
                                        <li><div class="member vertical-text" data-player-id="20">选手20</div></li>
                                      </ul>
                                    </li>
                                  </ul>
                                </li>
                                <!-- 八分之一决赛6 -->
                                <li>
                                  <div class="member">胜者11</div>
                                  <ul>
                                    <!-- 十六分之一决赛11 -->
                                    <li>
                                      <div class="member">胜者11</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="21">选手21</div></li>
                                        <li><div class="member vertical-text" data-player-id="22">选手22</div></li>
                                      </ul>
                                    </li>
                                    <!-- 十六分之一决赛12 -->
                                    <li>
                                      <div class="member">胜者12</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="23">选手23</div></li>
                                        <li><div class="member vertical-text" data-player-id="24">选手24</div></li>
                                      </ul>
                                    </li>
                                  </ul>
                                </li>
                              </ul>
                            </li>
                            <!-- 四分之一决赛4 -->
                            <li>
                              <div class="member">胜者13</div>
                              <ul>
                                <!-- 八分之一决赛7 -->
                                <li>
                                  <div class="member">胜者13</div>
                                  <ul>
                                    <!-- 十六分之一决赛13 -->
                                    <li>
                                      <div class="member">胜者13</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="25">选手25</div></li>
                                        <li><div class="member vertical-text" data-player-id="26">选手26</div></li>
                                      </ul>
                                    </li>
                                    <!-- 十六分之一决赛14 -->
                                    <li>
                                      <div class="member">胜者14</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="27">选手27</div></li>
                                        <li><div class="member vertical-text" data-player-id="28">选手28</div></li>
                                      </ul>
                                    </li>
                                  </ul>
                                </li>
                                <!-- 八分之一决赛8 -->
                                <li>
                                  <div class="member">胜者15</div>
                                  <ul>
                                    <!-- 十六分之一决赛15 -->
                                    <li>
                                      <div class="member">胜者15</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="29">选手29</div></li>
                                        <li><div class="member vertical-text" data-player-id="30">选手30</div></li>
                                      </ul>
                                    </li>
                                    <!-- 十六分之一决赛16 -->
                                    <li>
                                      <div class="member">胜者16</div>
                                      <ul>
                                        <li><div class="member vertical-text" data-player-id="31">选手31</div></li>
                                        <li><div class="member vertical-text" data-player-id="32">选手32</div></li>
                                        <li><div class="member vertical-text extra-player">总冠军</div></li>
                                      </ul>
                                    </li>
                                  </ul>
                                </li>
                              </ul>
                            </li>
                          </ul>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </li>
                <!-- 败者组冠军节点 - 作为胜者组冠军的兄弟节点 -->
                <li class="losers-bracket-root">
                  <!-- 败者组轮次标签 -->
                  <div class="loser-round-label loser-round-1">败者组第一轮（16进8）</div>
                  <div class="loser-round-label loser-round-2">败者组第二轮（16进8）</div>
                  <div class="loser-round-label loser-round-3">败者组第三轮（8进4）</div>
                  <div class="loser-round-label loser-round-4">败者组第四轮（8进4）</div>
                  <div class="loser-round-label loser-round-5">败者组第五轮（4进2）</div>
                  <div class="loser-round-label loser-round-6">败者组第六轮（4进2）</div>
                  <div class="loser-round-label loser-round-7">败者组第七轮（2进1）</div>
                  <div class="loser-round-label loser-round-8">败者组第八轮（2进1）</div>
                  <ul>
                    <!-- 败者组决赛 -->
                    <li class="loser-round-5-item">
                      <!-- 额外的胜者框2 -->
                      <div class="member loser-from-winner round5-winner-overlay-2" data-source="winner-round5-2">胜者6</div>
                      <!-- 新增的胜者框5 -->
                      <div class="member loser-from-winner round5-winner-overlay-5" data-source="winner-round5-5">胜者2</div>
                      <!-- 新增的胜者框6 -->
                      <div class="member loser-from-winner round5-winner-overlay-6" data-source="winner-round5-6">胜者16</div>
                      <!-- 胜者2右侧的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-7" data-source="winner-round5-7">胜者3</div>
                      <!-- 胜者16右侧的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-8" data-source="winner-round5-8">胜者14</div>
                      <!-- 胜者2和胜者3下方的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-9" data-source="winner-round5-9">胜者17</div>
                      <!-- 胜者16和胜者14下方的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-10" data-source="winner-round5-10">胜者18</div>
                      <!-- 胜者17右侧40px的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-14" data-source="winner-round5-14">胜者26</div>
                      <!-- 胜者18右侧40px的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-15" data-source="winner-round5-15">胜者27</div>
                      <!-- 胜者17和胜者18中间靠上的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-11" data-source="winner-round5-11">胜者19</div>
                      <!-- 胜者19旁边的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-12" data-source="winner-round5-12">胜者20</div>
                      <!-- 胜者20上方的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-13" data-source="winner-round5-13">半决赛3</div>
                      <!-- 胜者21左侧40px的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-16" data-source="winner-round5-16">半决赛4</div>
                      <!-- 胜者21上方40px的新选手框 -->
                      <div class="member loser-from-winner round5-winner-overlay-17" data-source="winner-round5-17">败者组冠军</div>
                      <ul>
                        <!-- 败者组第四轮1 -->
                        <li class="loser-round-4-item-1">
                          <!-- 胜者组的败者框（绝对定位，右侧） -->
                          <div class="member loser-from-winner round4-winner-overlay" data-source="winner-round4-1">胜者11</div>
                          <!-- 第二个胜者框（绝对定位） -->
                          <div class="member loser-from-winner round4-winner-overlay-3" data-source="winner-round4-1-extra">胜者8</div>
                          <!-- 右侧40px的新选手框 -->
                          <div class="member loser-from-winner round4-winner-overlay-right-1" data-source="winner-round4-right-1">胜者22</div>
                          <ul>
                            <!-- 败者组1/4决赛1 -->
                            <li class="loser-round-3-item-1">
                              <div class="member loser-round-3-box">败者1</div>
                              <!-- 胜者组的败者框（绝对定位，右侧） -->
                              <div class="member loser-from-winner round3-winner-overlay" data-source="winner-round3-1">胜者9</div>
                              <ul>
                                <!-- 败者组1/8决赛1 -->
                                <li class="loser-round-2-item-1">
                                  <div class="member">败者1</div>
                                  <!-- 胜者组的败者框（绝对定位，不影响布局） -->
                                  <div class="member loser-from-winner winner-overlay" data-source="winner-1">胜者10</div>
                                  <ul>
                                    <!-- 败者组1/16决赛1，接收正赛选手1-2的败者 -->
                                    <li>
                                      <div class="member loser-match" data-source="1-2">败者1</div>
                      </li>
                                    <!-- 败者组1/16决赛2，接收正赛选手3-4的败者 -->
                      <li>
                                      <div class="member loser-match" data-source="3-4">败者2</div>
                      </li>
                                  </ul>
                                </li>
                                <!-- 败者组1/8决赛2 -->
                                <li class="loser-round-2-item-2">
                                  <div class="member">败者3</div>
                                  <!-- 胜者组的败者框（绝对定位，不影响布局） -->
                                  <div class="member loser-from-winner winner-overlay" data-source="winner-2">胜者12</div>
                                  <ul>
                                    <!-- 败者组1/16决赛3，接收正赛选手5-6的败者 -->
                                    <li>
                                      <div class="member loser-match" data-source="5-6">败者3</div>
                      </li>
                                    <!-- 败者组1/16决赛4，接收正赛选手7-8的败者 -->
                      <li>
                                      <div class="member loser-match" data-source="7-8">败者4</div>
                      </li>
                                  </ul>
                                </li>
                              </ul>
                            </li>
                            <!-- 败者组1/4决赛2 -->
                            <li class="loser-round-3-item-2">
                              <div class="member loser-round-3-box">败者5</div>
                              <!-- 胜者组的败者框（绝对定位，右侧） -->
                              <div class="member loser-from-winner round3-winner-overlay" data-source="winner-round3-2">胜者13</div>
                              <!-- 右侧40px的新选手框 -->
                              <div class="member loser-from-winner round3-winner-overlay-right-2" data-source="winner-round3-right-2">胜者24</div>
                              <ul>
                                <!-- 败者组1/8决赛3 -->
                                <li class="loser-round-2-item-3">
                                  <div class="member">败者5</div>
                                  <!-- 胜者组的败者框（绝对定位，不影响布局） -->
                                  <div class="member loser-from-winner winner-overlay" data-source="winner-3">胜者14</div>
                                  <ul>
                                    <!-- 败者组1/16决赛5，接收正赛选手9-10的败者 -->
                                    <li>
                                      <div class="member loser-match" data-source="9-10">败者5</div>
                      </li>
                                    <!-- 败者组1/16决赛6，接收正赛选手11-12的败者 -->
                      <li>
                                      <div class="member loser-match" data-source="11-12">败者6</div>
                      </li>
                                  </ul>
                                </li>
                                <!-- 败者组1/8决赛4 -->
                                <li class="loser-round-2-item-4">
                                  <div class="member">败者7</div>
                                  <!-- 胜者组的败者框（绝对定位，不影响布局） -->
                                  <div class="member loser-from-winner winner-overlay" data-source="winner-4">胜者16</div>
                                  <ul>
                                    <!-- 败者组1/16决赛7，接收正赛选手13-14的败者 -->
                                    <li>
                                      <div class="member loser-match" data-source="13-14">败者7</div>
                      </li>
                                    <!-- 败者组1/16决赛8，接收正赛选手15-16的败者 -->
                      <li>
                                      <div class="member loser-match" data-source="15-16">败者8</div>
                      </li>
                                  </ul>
                                </li>
                              </ul>
                            </li>
                          </ul>
                        </li>
                        <!-- 败者组第四轮2 -->
                        <li class="loser-round-4-item-2">
                          <!-- 胜者组的败者框（绝对定位，右侧） -->
                          <div class="member loser-from-winner round4-winner-overlay" data-source="winner-round4-2">胜者5</div>
                          <!-- 右侧40px的新选手框 -->
                          <div class="member loser-from-winner round4-winner-overlay-right-2" data-source="winner-round4-right-2">胜者23</div>
                          <ul>
                            <!-- 败者组1/4决赛3 -->
                            <li class="loser-round-3-item-3">
                              <div class="member loser-round-3-box">败者9</div>
                              <!-- 胜者组的败者框（绝对定位，右侧） -->
                              <div class="member loser-from-winner round3-winner-overlay" data-source="winner-round3-3">胜者3</div>
                              <ul>
                                <!-- 败者组1/8决赛5 -->
                                <li class="loser-round-2-item-5">
                                  <div class="member">败者9</div>
                                  <!-- 胜者组的败者框（绝对定位，不影响布局） -->
                                  <div class="member loser-from-winner winner-overlay" data-source="winner-5">胜者2</div>
                                  <ul>
                                    <!-- 败者组1/16决赛9，接收正赛选手17-18的败者 -->
                                    <li>
                                      <div class="member loser-match" data-source="17-18">败者9</div>
                      </li>
                                    <!-- 败者组1/16决赛10，接收正赛选手19-20的败者 -->
                      <li>
                                      <div class="member loser-match" data-source="19-20">败者10</div>
                      </li>
                                  </ul>
                                </li>
                                <!-- 败者组1/8决赛6 -->
                                <li class="loser-round-2-item-6">
                                  <div class="member">败者11</div>
                                  <!-- 胜者组的败者框（绝对定位，不影响布局） -->
                                  <div class="member loser-from-winner winner-overlay" data-source="winner-6">胜者4</div>
                                  <ul>
                                    <!-- 败者组1/16决赛11，接收正赛选手21-22的败者 -->
                                    <li>
                                      <div class="member loser-match" data-source="21-22">败者11</div>
                      </li>
                                    <!-- 败者组1/16决赛12，接收正赛选手23-24的败者 -->
                      <li>
                                      <div class="member loser-match" data-source="23-24">败者12</div>
                      </li>
                                  </ul>
                                </li>
                              </ul>
                            </li>
                            <!-- 败者组1/4决赛4 -->
                            <li class="loser-round-3-item-4">
                              <div class="member loser-round-3-box">败者13</div>
                              <!-- 胜者组的败者框（绝对定位，右侧） -->
                              <div class="member loser-from-winner round3-winner-overlay" data-source="winner-round3-4">胜者7</div>
                              <!-- 右侧40px的新选手框 -->
                              <div class="member loser-from-winner round3-winner-overlay-right-4" data-source="winner-round3-right-4">胜者25</div>
                              <ul>
                                <!-- 败者组1/8决赛7 -->
                                <li class="loser-round-2-item-7">
                                  <div class="member">败者13</div>
                                  <!-- 胜者组的败者框（绝对定位，不影响布局） -->
                                  <div class="member loser-from-winner winner-overlay" data-source="winner-7">胜者6</div>
                                  <ul>
                                    <!-- 败者组1/16决赛13，接收正赛选手25-26的败者 -->
                                    <li>
                                      <div class="member loser-match" data-source="25-26">败者13</div>
                      </li>
                                    <!-- 败者组1/16决赛14，接收正赛选手27-28的败者 -->
                      <li>
                                      <div class="member loser-match" data-source="27-28">败者14</div>
                      </li>
                                  </ul>
                                </li>
                                <!-- 败者组1/8决赛8 -->
                                <li class="loser-round-2-item-8">
                                  <div class="member">败者15</div>
                                  <!-- 胜者组的败者框（绝对定位，不影响布局） -->
                                  <div class="member loser-from-winner winner-overlay" data-source="winner-8">胜者8</div>
                                  <ul>
                                    <!-- 败者组1/16决赛15，接收正赛选手29-30的败者 -->
                                    <li>
                                      <div class="member loser-match" data-source="29-30">败者15</div>
                      </li>
                                    <!-- 败者组1/16决赛16，接收正赛选手31-32的败者 -->
                      <li>
                                      <div class="member loser-match" data-source="31-32">败者16</div>
                      </li>
                    </ul>
                  </li>
                              </ul>
                            </li>
                          </ul>
                        </li>
                      </ul>
                    </li>
                  </ul>
                </li>
                <!-- 败者组结构结束 -->
                </ul>
                
                <!-- 败者组标题 -->
                <div class="losers-bracket-title">
                  <h3 class="bracket-title bracket-title-right">败者组</h3>
                </div>
      </div>
    </div>
    
      </div>
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, nextTick } from 'vue'


// 缩放和拖拽相关变量
const scale = ref(1)
const position = ref({ x: 0, y: 0 })
const isDragging = ref(false)
const dragStart = ref({ x: 0, y: 0 })
const bracketContainer = ref<HTMLElement | null>(null)


// 重置视图
const resetView = () => {
  scale.value = 1
  position.value = { x: 0, y: 0 }
}



// 组件挂载后
// 组件销毁前（第一个清理函数）
onBeforeUnmount(() => {
  // 清理任何可能的事件监听器或状态
  resetView()
})

// 缩放功能
const minScale = 0.5;
const maxScale = 2;
const zoomStep = 0.1;

// 拖动功能
const lastPosition = ref({ x: 0, y: 0 });

// 容器引用

// 缩放方法
const zoomIn = () => {
  if (scale.value < maxScale) {
    scale.value = Math.min(maxScale, scale.value + zoomStep);
  }
};

const zoomOut = () => {
  if (scale.value > minScale) {
    scale.value = Math.max(minScale, scale.value - zoomStep);
  }
};

const resetZoom = () => {
  scale.value = 1;
  position.value.x = 0;
  position.value.y = 0;
};

const onWheel = (e: WheelEvent) => {
  e.preventDefault();
  
  // 获取鼠标相对于容器的位置
  const rect = bracketContainer.value?.getBoundingClientRect();
  if (!rect) return;
  
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;
  
  // 计算缩放
  const delta = -Math.sign(e.deltaY) * zoomStep;
  const newScale = Math.max(minScale, Math.min(maxScale, scale.value + delta));
  
  if (newScale !== scale.value) {
    // 计算新位置以向鼠标位置缩放
    const scaleRatio = newScale / scale.value;
    const newX = mouseX - (mouseX - position.value.x) * scaleRatio;
    const newY = mouseY - (mouseY - position.value.y) * scaleRatio;
    
    position.value.x = newX;
    position.value.y = newY;
    scale.value = newScale;
  }
};

// 拖动方法
const startDrag = (e: MouseEvent) => {
  isDragging.value = true;
  dragStart.value.x = e.clientX;
  dragStart.value.y = e.clientY;
  lastPosition.value.x = position.value.x;
  lastPosition.value.y = position.value.y;
};

const onDrag = (e: MouseEvent) => {
  if (!isDragging.value) return;
  
  const dx = e.clientX - dragStart.value.x;
  const dy = e.clientY - dragStart.value.y;
  
  position.value.x = lastPosition.value.x + dx;
  position.value.y = lastPosition.value.y + dy;
};

const stopDrag = () => {
  isDragging.value = false;
};



// 创建连接线
const createConnectionLines = () => {
      const connectionLinesContainer = document.querySelector('.connection-lines');
  if (connectionLinesContainer) {
    // 清空所有连接线
    connectionLinesContainer.innerHTML = '';
    
    // ========== JavaScript SVG 动态绘制详细教程 ==========
    
    console.log('=== JavaScript SVG 动态绘制教程开始 ===');
    
    // 步骤1：创建 SVG 容器
    console.log('步骤1：创建 SVG 容器');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.width = '100%';
    svg.style.height = '100%';
    svg.style.position = 'absolute';
    svg.style.top = '0';
    svg.style.left = '0';
    svg.style.pointerEvents = 'none'; // 不阻挡鼠标事件
    svg.style.zIndex = '1'; // 确保在选手框之上
    svg.style.overflow = 'visible'; // 允许显示负坐标内容
    
    console.log('✅ SVG 容器创建完成');
    
    // 步骤0：初始化网格控制变量
    console.log('步骤0：初始化网格控制变量');
    
    // 网格控制变量
    let currentGridLines: SVGLineElement[] = [];
    let currentAxesLines: SVGLineElement[] = [];
    let gridVisible = true;
    
    console.log('✅ 网格控制变量已初始化');
    
    // 步骤0.5：绘制网格系统
    console.log('步骤0.5：绘制网格系统');
    
    // 获取容器尺寸和位置
    const containerRect = connectionLinesContainer.getBoundingClientRect();
    const containerWidth = containerRect.width;
    const containerHeight = containerRect.height;
    
    // 获取页面的实际内容区域
    const pageContent = document.querySelector('.bracket-content');
    const pageRect = pageContent ? pageContent.getBoundingClientRect() : containerRect;
    
    // 计算实际的绘制区域，包含左侧超出的内容
    const actualWidth = Math.max(containerWidth, pageRect.width);
    const actualHeight = Math.max(containerHeight, pageRect.height);
    
    // 计算左侧偏移量，确保网格覆盖所有内容
    const leftOffset = Math.min(-500, pageRect.left - containerRect.left - 100); // 扩展到左侧更多空间
    const rightExtent = Math.max(actualWidth + 500, pageRect.right - containerRect.left + 100); // 扩展到右侧更多空间
    const topOffset = Math.min(-200, pageRect.top - containerRect.top - 50); // 扩展到顶部更多空间
    const bottomExtent = Math.max(actualHeight + 200, pageRect.bottom - containerRect.top + 50); // 扩展到底部更多空间
    
    console.log(`容器尺寸: ${containerWidth} x ${containerHeight}`);
    console.log(`页面内容尺寸: ${pageRect.width} x ${pageRect.height}`);
    console.log(`实际绘制区域: ${actualWidth} x ${actualHeight}`);
    console.log(`左侧偏移: ${leftOffset}, 右侧延伸: ${rightExtent}`);
    console.log(`顶部偏移: ${topOffset}, 底部延伸: ${bottomExtent}`);
    
    // 绘制网格线
    const drawGrid = (gridSize = 50, color = '#e0e0e0') => {
      console.log(`绘制网格: 间距 ${gridSize}px, 颜色 ${color}`);
      
      // 根据网格大小调整线宽和透明度
      let strokeWidth = '0.5';
      let opacity = '0.6';
      
      if (gridSize === 10) {
        strokeWidth = '0.5';
        opacity = '0.7';
      } else if (gridSize === 50) {
        strokeWidth = '0.6';
        opacity = '0.8';
      } else if (gridSize === 100) {
        strokeWidth = '0.8';
        opacity = '0.9';
      }
      
      // 绘制垂直网格线 - 使用负坐标包含左侧内容
      for (let x = leftOffset; x <= rightExtent; x += gridSize) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x.toString());
        line.setAttribute('y1', topOffset.toString());
        line.setAttribute('x2', x.toString());
        line.setAttribute('y2', bottomExtent.toString());
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-width', strokeWidth);
        line.setAttribute('opacity', opacity);
        svg.appendChild(line);
        currentGridLines.push(line);
      }
      
      // 绘制水平网格线 - 使用负坐标包含顶部内容
      for (let y = topOffset; y <= bottomExtent; y += gridSize) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', leftOffset.toString());
        line.setAttribute('y1', y.toString());
        line.setAttribute('x2', rightExtent.toString());
        line.setAttribute('y2', y.toString());
        line.setAttribute('stroke', color);
        line.setAttribute('stroke-width', strokeWidth);
        line.setAttribute('opacity', opacity);
        svg.appendChild(line);
        currentGridLines.push(line);
      }
      
      console.log('✅ 网格绘制完成');
    };
    
    // 绘制坐标轴
    const drawAxes = () => {
      console.log('绘制坐标轴');
      
      // X轴 - 使用负坐标覆盖整个内容区域
      const xAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      xAxis.setAttribute('x1', leftOffset.toString());
      xAxis.setAttribute('y1', '0');
      xAxis.setAttribute('x2', rightExtent.toString());
      xAxis.setAttribute('y2', '0');
      xAxis.setAttribute('stroke', '#ff0000');
      xAxis.setAttribute('stroke-width', '2');
      xAxis.setAttribute('opacity', '0.8');
      svg.appendChild(xAxis);
      currentAxesLines.push(xAxis);
      
      // Y轴 - 使用负坐标覆盖整个内容区域
      const yAxis = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      yAxis.setAttribute('x1', '0');
      yAxis.setAttribute('y1', topOffset.toString());
      yAxis.setAttribute('x2', '0');
      yAxis.setAttribute('y2', bottomExtent.toString());
      yAxis.setAttribute('stroke', '#00ff00');
      yAxis.setAttribute('stroke-width', '2');
      yAxis.setAttribute('opacity', '0.8');
      svg.appendChild(yAxis);
      currentAxesLines.push(yAxis);
      
      // 添加坐标标签 - 使用负坐标范围
      for (let x = leftOffset; x <= rightExtent; x += 100) {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x.toString());
        text.setAttribute('y', '15');
        text.setAttribute('font-size', '12');
        text.setAttribute('fill', '#ff0000');
        text.setAttribute('text-anchor', 'middle');
        text.textContent = x.toString();
        svg.appendChild(text);
      }
      
      for (let y = topOffset; y <= bottomExtent; y += 100) {
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', '5');
        text.setAttribute('y', (y + 5).toString());
        text.setAttribute('font-size', '12');
        text.setAttribute('fill', '#00ff00');
        text.textContent = y.toString();
        svg.appendChild(text);
      }
      
      console.log('✅ 坐标轴绘制完成');
    };
    
    // 绘制参考点
    const drawReferencePoints = () => {
      console.log('绘制参考点');
      
      const points = [
        { x: 100, y: 100, color: '#ff0000', label: 'A(100,100)' },
        { x: 200, y: 200, color: '#00ff00', label: 'B(200,200)' },
        { x: 300, y: 150, color: '#0000ff', label: 'C(300,150)' },
        { x: 400, y: 300, color: '#ff00ff', label: 'D(400,300)' }
      ];
      
      points.forEach(point => {
        // 绘制圆形
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', point.x.toString());
        circle.setAttribute('cy', point.y.toString());
        circle.setAttribute('r', '5');
        circle.setAttribute('fill', point.color);
        circle.setAttribute('opacity', '0.8');
        svg.appendChild(circle);
        
        // 绘制标签
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', (point.x + 10).toString());
        text.setAttribute('y', (point.y - 10).toString());
        text.setAttribute('font-size', '12');
        text.setAttribute('fill', point.color);
        text.setAttribute('font-weight', 'bold');
        text.textContent = point.label;
        svg.appendChild(text);
      });
      
      console.log('✅ 参考点绘制完成');
    };
    
    // 绘制网格和坐标系统（可选）
    const showGrid = false; // 设置为 false 可以隐藏网格
    const showAxes = false; // 设置为 false 可以隐藏坐标轴
    const showReferencePoints = false; // 设置为 false 可以隐藏参考点（默认隐藏）
    
    console.log('🔧 网格配置:');
    console.log('  - showGrid:', showGrid);
    console.log('  - showAxes:', showAxes);
    console.log('  - showReferencePoints:', showReferencePoints);
    
    // 测试负坐标显示
    const testNegativeCoordinates = () => {
      console.log('测试负坐标显示');
      
      // 在负坐标位置绘制测试点
      const testPoints = [
        { x: -100, y: 100, color: '#ff0000', label: 'A(-100,100)' },
        { x: -200, y: 200, color: '#00ff00', label: 'B(-200,200)' },
        { x: -300, y: 150, color: '#0000ff', label: 'C(-300,150)' },
        { x: 100, y: -50, color: '#ff00ff', label: 'D(100,-50)' }
      ];
      
      testPoints.forEach(point => {
        // 绘制圆形
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', point.x.toString());
        circle.setAttribute('cy', point.y.toString());
        circle.setAttribute('r', '8');
        circle.setAttribute('fill', point.color);
        circle.setAttribute('opacity', '0.8');
        svg.appendChild(circle);
        
        // 绘制标签
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', (point.x + 15).toString());
        text.setAttribute('y', (point.y - 10).toString());
        text.setAttribute('font-size', '14');
        text.setAttribute('fill', point.color);
        text.setAttribute('font-weight', 'bold');
        text.textContent = point.label;
        svg.appendChild(text);
      });
      
      console.log('✅ 负坐标测试点绘制完成');
    };
    
    // 自动应用网格设置（默认显示所有网格和坐标轴）
    console.log('🎯 开始绘制网格系统...');
    
    if (showGrid) {
      console.log('📐 绘制10px网格...');
      drawGrid(10, '#e8e8e8');  // 10px 超细网格
      
      console.log('📐 绘制50px网格...');
      drawGrid(50, '#d8d8d8');  // 50px 细网格
      
      console.log('📐 绘制100px网格...');
      drawGrid(100, '#c8c8c8'); // 100px 粗网格
    } else {
      console.log('⚠️ 网格已禁用');
    }
    
    if (showAxes) {
      console.log('📐 绘制坐标轴...');
      drawAxes();
    } else {
      console.log('⚠️ 坐标轴已禁用');
    }
    
    // 默认隐藏参考点和负坐标测试点（保持简洁）
    if (showReferencePoints) {
      console.log('📐 绘制参考点和测试点...');
      drawReferencePoints();
      testNegativeCoordinates();
    } else {
      console.log('ℹ️ 参考点和测试点已禁用（保持界面简洁）');
    }
    
    console.log('✅ 网格系统绘制完成！');
    console.log('📋 当前网格配置:');
    console.log('  - 10px网格: ' + (showGrid ? '✅ 显示 (#e8e8e8)' : '❌ 隐藏'));
    console.log('  - 50px网格: ' + (showGrid ? '✅ 显示 (#d8d8d8)' : '❌ 隐藏'));
    console.log('  - 100px网格: ' + (showGrid ? '✅ 显示 (#c8c8c8)' : '❌ 隐藏'));
    console.log('  - 坐标轴: ' + (showAxes ? '✅ 显示 (红色X轴, 绿色Y轴)' : '❌ 隐藏'));
    console.log('  - 参考点: ' + (showReferencePoints ? '✅ 显示' : '❌ 隐藏'));
    console.log('  - 负坐标测试: ' + (showReferencePoints ? '✅ 显示' : '❌ 隐藏'));
    
    // 步骤2：定义绘制函数
    console.log('步骤2：定义绘制函数');
    
    // 2.1 绘制直线函数
    const drawLine = (x1: number, y1: number, x2: number, y2: number, color: string = '#ccc', strokeWidth: number = 1) => {
      console.log(`绘制直线: (${x1}, ${y1}) -> (${x2}, ${y2}), 颜色: ${color}, 粗细: ${strokeWidth}`);
      
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', x1.toString());
      line.setAttribute('y1', y1.toString());
      line.setAttribute('x2', x2.toString());
      line.setAttribute('y2', y2.toString());
      line.setAttribute('stroke', color);
      line.setAttribute('stroke-width', strokeWidth.toString());
      line.setAttribute('shape-rendering', 'crispEdges');
      line.setAttribute('vector-effect', 'non-scaling-stroke');
      
      svg.appendChild(line);
      
      // 保存到历史记录
      saveToHistory('line', { x1, y1, x2, y2, color, strokeWidth }, line);
      
      console.log('✅ 直线绘制完成');
    };
    
    // 2.2 绘制路径函数（曲线、折线）
    const drawPath = (pathData: string, color: string = '#ccc', strokeWidth: number = 1) => {
      console.log(`绘制路径: ${pathData}, 颜色: ${color}, 粗细: ${strokeWidth}`);
      
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', pathData);
      path.setAttribute('stroke', color);
      path.setAttribute('stroke-width', strokeWidth.toString());
      path.setAttribute('fill', 'none');
      path.setAttribute('shape-rendering', 'crispEdges');
      path.setAttribute('vector-effect', 'non-scaling-stroke');
      
      svg.appendChild(path);
      
      // 保存到历史记录
      saveToHistory('path', { pathData, color, strokeWidth }, path);
      
      console.log('✅ 路径绘制完成');
    };
    
    // 2.3 绘制带箭头的线
    const drawArrowLine = (x1: number, y1: number, x2: number, y2: number, color: string = '#ccc') => {
      console.log(`绘制带箭头线: (${x1}, ${y1}) -> (${x2}, ${y2}), 颜色: ${color}`);
      
      // 绘制主线
      drawLine(x1, y1, x2, y2, color, 2);
      
      // 计算箭头方向
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const arrowLength = 8;
      
      // 绘制箭头
      const arrowX1 = x2 - arrowLength * Math.cos(angle - Math.PI / 6);
      const arrowY1 = y2 - arrowLength * Math.sin(angle - Math.PI / 6);
      const arrowX2 = x2 - arrowLength * Math.cos(angle + Math.PI / 6);
      const arrowY2 = y2 - arrowLength * Math.sin(angle + Math.PI / 6);
      
      drawLine(x2, y2, arrowX1, arrowY1, color, 2);
      drawLine(x2, y2, arrowX2, arrowY2, color, 2);
      console.log('✅ 带箭头线绘制完成');
    };
    
    // 2.4 绘制弯曲连接线
    const drawCurvedLine = (x1: number, y1: number, x2: number, y2: number, color: string = '#ccc') => {
      console.log(`绘制弯曲线: (${x1}, ${y1}) -> (${x2}, ${y2}), 颜色: ${color}`);
      
      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      const controlX = midX;
      const controlY = midY - Math.abs(x2 - x1) * 0.3; // 弯曲程度
      
      const pathData = `M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}`;
      drawPath(pathData, color, 2);
      console.log('✅ 弯曲线绘制完成');
    };
    
    // 2.5 绘制矩形（用于调试）
    const drawRect = (x: number, y: number, width: number, height: number, color: string = '#ff0000') => {
      console.log(`绘制矩形: 位置(${x}, ${y}), 大小(${width} x ${height}), 颜色: ${color}`);
      
      const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      rect.setAttribute('x', x.toString());
      rect.setAttribute('y', y.toString());
      rect.setAttribute('width', width.toString());
      rect.setAttribute('height', height.toString());
      rect.setAttribute('fill', 'none');
      rect.setAttribute('stroke', color);
      rect.setAttribute('stroke-width', '2');
      rect.setAttribute('opacity', '0.5');
      
      svg.appendChild(rect);
      console.log('✅ 矩形绘制完成');
    };
    
    // 2.6 绘制圆形（用于调试）
    const drawCircle = (cx: number, cy: number, r: number, color: string = '#ff0000') => {
      console.log(`绘制圆形: 中心(${cx}, ${cy}), 半径: ${r}, 颜色: ${color}`);
      
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', cx.toString());
      circle.setAttribute('cy', cy.toString());
      circle.setAttribute('r', r.toString());
      circle.setAttribute('fill', color);
      circle.setAttribute('opacity', '0.7');
      
      svg.appendChild(circle);
      console.log('✅ 圆形绘制完成');
    };
    
    console.log('✅ 所有绘制函数定义完成');
    
    // 步骤3：获取元素位置的辅助函数
    console.log('步骤3：定义元素位置获取函数');
    
    const getElementCenter = (selector: string) => {
      console.log(`获取元素位置: ${selector}`);
      
      const element = document.querySelector(selector);
      if (!element) {
        console.log(`❌ 未找到元素: ${selector}`);
        return null;
      }
      
      const rect = element.getBoundingClientRect();
      const containerRect = connectionLinesContainer.getBoundingClientRect();
      
      // 计算相对于连接线容器的位置
      // 如果元素在容器左侧，坐标可能为负数
      const center = {
        x: rect.left + rect.width / 2 - containerRect.left,
        y: rect.top + rect.height / 2 - containerRect.top
      };
      
      console.log(`元素原始位置: (${rect.left}, ${rect.top})`);
      console.log(`容器位置: (${containerRect.left}, ${containerRect.top})`);
      console.log(`✅ 相对位置: (${center.x}, ${center.y})`);
      
      return center;
    };
    
    const getElementRect = (selector: string) => {
      console.log(`获取元素矩形: ${selector}`);
      
      const element = document.querySelector(selector);
      if (!element) {
        console.log(`❌ 未找到元素: ${selector}`);
        return null;
      }
      
      const rect = element.getBoundingClientRect();
      const containerRect = connectionLinesContainer.getBoundingClientRect();
      
      const elementRect = {
        x: rect.left - containerRect.left,
        y: rect.top - containerRect.top,
        width: rect.width,
        height: rect.height
      };
      
      console.log(`✅ 元素矩形: 位置(${elementRect.x}, ${elementRect.y}), 大小(${elementRect.width} x ${elementRect.height})`);
      return elementRect;
    };
    
    console.log('✅ 位置获取函数定义完成');
    
    // 步骤4：清除所有连接线
    console.log('步骤4：清除所有连接线');
    console.log('✅ 所有连接线已清除，仅保留网格系统');
    
    // 2.7 清除特定线条的函数
    const clearLine = (x1: number, y1: number, x2: number, y2: number, color: string = '#ccc', strokeWidth: number = 1) => {
      console.log(`清除线条: (${x1}, ${y1}) -> (${x2}, ${y2}), 颜色: ${color}, 粗细: ${strokeWidth}`);
      
      const svgElement = connectionLinesContainer.querySelector('svg');
      if (!svgElement) {
        console.log('❌ 未找到SVG容器');
        return;
      }
      
      // 查找匹配的线条
      const lines = svgElement.querySelectorAll('line');
      let removedCount = 0;
      
      lines.forEach(line => {
        const lineX1 = parseFloat(line.getAttribute('x1') || '0');
        const lineY1 = parseFloat(line.getAttribute('y1') || '0');
        const lineX2 = parseFloat(line.getAttribute('x2') || '0');
        const lineY2 = parseFloat(line.getAttribute('y2') || '0');
        const lineColor = line.getAttribute('stroke') || '';
        const lineWidth = parseFloat(line.getAttribute('stroke-width') || '0');
        
        // 检查是否匹配（允许小的误差）
        const tolerance = 1;
        if (Math.abs(lineX1 - x1) <= tolerance &&
            Math.abs(lineY1 - y1) <= tolerance &&
            Math.abs(lineX2 - x2) <= tolerance &&
            Math.abs(lineY2 - y2) <= tolerance &&
            lineColor === color &&
            Math.abs(lineWidth - strokeWidth) <= tolerance) {
          line.remove();
          removedCount++;
        }
      });
      
      console.log(`✅ 已清除 ${removedCount} 条匹配的线条`);
    };
    
    // 2.8 清除所有线条的函数
    const clearAllLines = () => {
      console.log('清除所有线条');
      const svgElement = connectionLinesContainer.querySelector('svg');
      if (svgElement) {
        svgElement.innerHTML = '';
        console.log('✅ 所有线条已清除');
      }
    };
    
    // 2.9 恢复网格系统的函数
    const restoreGrid = () => {
      console.log('恢复网格系统');
      const svgElement = connectionLinesContainer.querySelector('svg');
      if (svgElement) {
        svgElement.innerHTML = '';
        
        // 重新绘制网格
        if (showGrid) {
          drawGrid(10, '#e8e8e8');
          drawGrid(50, '#d8d8d8');
          drawGrid(100, '#c8c8c8');
        }
        
        if (showAxes) {
          drawAxes();
        }
        
        if (showReferencePoints) {
          drawReferencePoints();
        }
        
        testNegativeCoordinates();
        
        console.log('✅ 网格系统已恢复');
      }
    };
    
    // 2.10 完全重新初始化的函数
    const reinitialize = () => {
      console.log('完全重新初始化绘制系统');
      const connectionLinesContainer = document.querySelector('.connection-lines');
      if (connectionLinesContainer) {
      connectionLinesContainer.innerHTML = '';
        createConnectionLines();
        console.log('✅ 绘制系统已完全重新初始化');
      }
    };
    
    // 2.11 连线历史记录管理
    let lineHistory: Array<{
      type: string;
      params: any;
      element?: SVGElement;
    }> = [];
    
    // 保存连线到历史记录
    const saveToHistory = (type: string, params: any, element?: SVGElement) => {
      lineHistory.push({
        type,
        params,
        element
      });
      console.log(`📝 已保存到历史记录: ${type}`, params);
    };
    
    // 从历史记录恢复所有连线
    const restoreFromHistory = () => {
      console.log('从历史记录恢复所有连线');
      
      if (lineHistory.length === 0) {
        console.log('❌ 历史记录为空，没有可恢复的连线');
            return;
          }
      
      let restoredCount = 0;
      
      lineHistory.forEach((record, index) => {
        try {
          switch (record.type) {
            case 'line':
              drawLine(record.params.x1, record.params.y1, record.params.x2, record.params.y2, record.params.color, record.params.strokeWidth);
              restoredCount++;
              break;
            case 'path':
              drawPath(record.params.pathData, record.params.color, record.params.strokeWidth);
              restoredCount++;
              break;
            case 'arrowLine':
              drawArrowLine(record.params.x1, record.params.y1, record.params.x2, record.params.y2, record.params.color);
              restoredCount++;
              break;
            case 'curvedLine':
              drawCurvedLine(record.params.x1, record.params.y1, record.params.x2, record.params.y2, record.params.color);
              restoredCount++;
              break;
            case 'rect':
              drawRect(record.params.x, record.params.y, record.params.width, record.params.height, record.params.color);
              restoredCount++;
              break;
            case 'circle':
              drawCircle(record.params.cx, record.params.cy, record.params.r, record.params.color);
              restoredCount++;
              break;
            default:
              console.log(`⚠️ 未知类型: ${record.type}`);
          }
    } catch (error) {
          console.log(`❌ 恢复第${index + 1}条记录时出错:`, error);
        }
      });
      
      console.log(`✅ 已恢复 ${restoredCount} 条连线`);
    };
    
    // 清除历史记录
    const clearHistory = () => {
      lineHistory = [];
      console.log('🗑️ 历史记录已清除');
    };
    
    // 显示历史记录
    const showHistory = () => {
      console.log(`📋 历史记录 (共${lineHistory.length}条):`);
      lineHistory.forEach((record, index) => {
        console.log(`  ${index + 1}. ${record.type}:`, record.params);
      });
    };
    
    // 2.12 保存连线到本地存储
    const saveLinesToLocal = (filename: string = 'tournament-lines') => {
      try {
        const dataToSave = {
          timestamp: new Date().toISOString(),
          lines: lineHistory.map(record => ({
            type: record.type,
            params: record.params
          }))
        };
        
        const jsonData = JSON.stringify(dataToSave, null, 2);
        const blob = new Blob([jsonData], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        console.log(`✅ 连线已保存到文件: ${filename}.json (共${lineHistory.length}条)`);
        return true;
      } catch (error) {
        console.error('❌ 保存失败:', error);
        return false;
      }
    };
    
    // 2.13 从本地存储加载连线
    const loadLinesFromFile = (file: File) => {
      try {
        const reader = new FileReader();
        
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target?.result as string);
            
            if (!data.lines || !Array.isArray(data.lines)) {
              console.error('❌ 文件格式不正确');
              return;
            }
            
            // 清除现有历史记录
            lineHistory = [];
            
            // 恢复历史记录
            lineHistory = data.lines.map((record: any) => ({
              type: record.type,
              params: record.params
            }));
            
            console.log(`✅ 已加载 ${lineHistory.length} 条连线`);
            console.log(`📅 保存时间: ${data.timestamp}`);
            
            // 自动恢复连线
            restoreFromHistory();
    } catch (error) {
            console.error('❌ 解析文件失败:', error);
          }
        };
        
        reader.onerror = () => {
          console.error('❌ 读取文件失败');
        };
        
        reader.readAsText(file);
      } catch (error) {
        console.error('❌ 加载失败:', error);
      }
    };
    
    // 2.14 创建文件选择器
    const selectAndLoadFile = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          loadLinesFromFile(file);
        }
      };
      input.click();
    };
    
    // 2.15 生成连线代码
    const generateLineCode = () => {
      console.log('生成连线代码...');
      
      if (lineHistory.length === 0) {
        console.log('❌ 没有连线记录');
        return '';
      }
      
      let code = '// 自动生成的连线代码\n';
      code += '// 生成时间: ' + new Date().toLocaleString() + '\n';
      code += '// 连线数量: ' + lineHistory.length + '\n\n';
      
      lineHistory.forEach((record, index) => {
        code += `// 连线 ${index + 1}\n`;
        
        switch (record.type) {
          case 'line':
            code += `drawLine(${record.params.x1}, ${record.params.y1}, ${record.params.x2}, ${record.params.y2}, "${record.params.color}", ${record.params.strokeWidth});\n`;
            break;
          case 'path':
            code += `drawPath("${record.params.pathData}", "${record.params.color}", ${record.params.strokeWidth});\n`;
            break;
          case 'arrowLine':
            code += `drawArrowLine(${record.params.x1}, ${record.params.y1}, ${record.params.x2}, ${record.params.y2}, "${record.params.color}");\n`;
            break;
          case 'curvedLine':
            code += `drawCurvedLine(${record.params.x1}, ${record.params.y1}, ${record.params.x2}, ${record.params.y2}, "${record.params.color}");\n`;
            break;
          case 'rect':
            code += `drawRect(${record.params.x}, ${record.params.y}, ${record.params.width}, ${record.params.height}, "${record.params.color}");\n`;
            break;
          case 'circle':
            code += `drawCircle(${record.params.cx}, ${record.params.cy}, ${record.params.r}, "${record.params.color}");\n`;
            break;
        }
        code += '\n';
      });
      
      console.log('✅ 连线代码已生成');
      console.log('📋 代码预览:');
      console.log(code);
      
      return code;
    };
    
    // 2.16 复制连线代码到剪贴板
    const copyLineCode = () => {
      const code = generateLineCode();
      
      if (code === '') {
        console.log('❌ 没有连线记录');
        return false;
      }
      
      // 复制到剪贴板
      navigator.clipboard.writeText(code).then(() => {
        console.log('✅ 连线代码已复制到剪贴板');
        console.log('📋 您可以将代码粘贴到任何地方');
      }).catch(err => {
        console.error('❌ 复制失败:', err);
      });
      
      return true;
    };
    
    // 2.17 显示连线代码
    const showLineCode = () => {
      const code = generateLineCode();
      
      if (code === '') {
        console.log('❌ 没有连线记录');
        return;
      }
      
      // 在控制台显示代码
      console.log('='.repeat(80));
      console.log('📋 连线代码 (共 ' + lineHistory.length + ' 条):');
      console.log('='.repeat(80));
      console.log(code);
      console.log('='.repeat(80));
      console.log('💡 提示: 使用 copyLineCode() 复制代码到剪贴板');
    };
    
    // 2.16 显示/隐藏网格
    const toggleGrid = (show: boolean = true) => {
      gridVisible = show;
      console.log(`网格${show ? '显示' : '隐藏'}`);
      
      currentGridLines.forEach(line => {
        line.style.display = show ? '' : 'none';
      });
      
      currentAxesLines.forEach(line => {
        line.style.display = show ? '' : 'none';
      });
      
      console.log(`✅ 网格已${show ? '显示' : '隐藏'}`);
    };
    
    // 2.17 清除所有网格
    const clearGrid = () => {
      console.log('清除所有网格');
      
      currentGridLines.forEach(line => line.remove());
      currentAxesLines.forEach(line => line.remove());
      
      currentGridLines = [];
      currentAxesLines = [];
      
      console.log('✅ 所有网格已清除');
    };
    
    // 2.18 重新绘制网格
    const redrawGrid = () => {
      console.log('重新绘制网格');
      
      // 清除现有网格
      clearGrid();
      
      // 重新绘制
      if (showGrid) {
        drawGrid(10, '#e8e8e8');
        drawGrid(50, '#d8d8d8');
        drawGrid(100, '#c8c8c8');
      }
      
      if (showAxes) {
        drawAxes();
      }
      
      console.log('✅ 网格已重新绘制');
    };
    
    // 2.19 快速设置网格
    const setupGrid = (options: {
      show10px?: boolean;
      show50px?: boolean;
      show100px?: boolean;
      showAxes?: boolean;
      showLabels?: boolean;
      color10px?: string;
      color50px?: string;
      color100px?: string;
    } = {}) => {
      console.log('设置网格:', options);
      
      // 默认设置
      const config = {
        show10px: options.show10px !== false,
        show50px: options.show50px !== false,
        show100px: options.show100px !== false,
        showAxes: options.showAxes !== false,
        showLabels: options.showLabels !== false,
        color10px: options.color10px || '#e8e8e8',
        color50px: options.color50px || '#d8d8d8',
        color100px: options.color100px || '#c8c8c8'
      };
      
      // 清除现有网格
      clearGrid();
      
      // 绘制网格
      if (config.show10px) {
        drawGrid(10, config.color10px);
      }
      if (config.show50px) {
        drawGrid(50, config.color50px);
      }
      if (config.show100px) {
        drawGrid(100, config.color100px);
      }
      
      // 绘制坐标轴
      if (config.showAxes) {
        drawAxes();
      }
      
      console.log('✅ 网格设置完成');
      console.log('📋 当前设置:');
      console.log(`  - 10px网格: ${config.show10px ? '显示' : '隐藏'} (${config.color10px})`);
      console.log(`  - 50px网格: ${config.show50px ? '显示' : '隐藏'} (${config.color50px})`);
      console.log(`  - 100px网格: ${config.show100px ? '显示' : '隐藏'} (${config.color100px})`);
      console.log(`  - 坐标轴: ${config.showAxes ? '显示' : '隐藏'}`);
    };
    
    // 2.19 每隔200x200绘制测试点
    const drawTestPoints = (gridSize: number = 200, color: string = '#ff0000') => {
      console.log(`绘制测试点: 网格间距 ${gridSize}px, 颜色 ${color}`);
      
      // 获取绘制范围
      const containerRect = connectionLinesContainer.getBoundingClientRect();
      const pageContent = document.querySelector('.bracket-content');
      const pageRect = pageContent ? pageContent.getBoundingClientRect() : containerRect;
      
      const leftOffset = Math.min(-500, pageRect.left - containerRect.left - 100);
      const rightExtent = Math.max(containerRect.width + 500, pageRect.right - containerRect.left + 100);
      const topOffset = Math.min(-200, pageRect.top - containerRect.top - 50);
      const bottomExtent = Math.max(containerRect.height + 200, pageRect.bottom - containerRect.top + 50);
      
      let pointCount = 0;
      
      // 在网格交叉点绘制测试点
      for (let x = leftOffset; x <= rightExtent; x += gridSize) {
        for (let y = topOffset; y <= bottomExtent; y += gridSize) {
          // 绘制圆形测试点
          const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          circle.setAttribute('cx', x.toString());
          circle.setAttribute('cy', y.toString());
          circle.setAttribute('r', '4');
          circle.setAttribute('fill', color);
          circle.setAttribute('opacity', '0.8');
          svg.appendChild(circle);
          
          // 绘制坐标标签
          const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
          text.setAttribute('x', (x + 8).toString());
          text.setAttribute('y', (y - 8).toString());
          text.setAttribute('font-size', '10');
          text.setAttribute('fill', color);
          text.setAttribute('font-weight', 'bold');
          text.textContent = `(${x},${y})`;
          svg.appendChild(text);
          
          pointCount++;
        }
      }
      
      console.log(`✅ 已绘制 ${pointCount} 个测试点`);
      return pointCount;
    };
    
    // 暴露绘制函数到全局作用域，供控制台测试使用
    (window as any).drawLine = drawLine;
    (window as any).drawPath = drawPath;
    (window as any).drawArrowLine = drawArrowLine;
    (window as any).drawCurvedLine = drawCurvedLine;
    (window as any).drawRect = drawRect;
    (window as any).drawCircle = drawCircle;
    (window as any).getElementCenter = getElementCenter;
    (window as any).getElementRect = getElementRect;
    (window as any).clearLine = clearLine;
    (window as any).clearAllLines = clearAllLines;
    (window as any).restoreGrid = restoreGrid;
    (window as any).reinitialize = reinitialize;
    (window as any).restoreFromHistory = restoreFromHistory;
    (window as any).clearHistory = clearHistory;
    (window as any).showHistory = showHistory;
    (window as any).saveLinesToLocal = saveLinesToLocal;
    (window as any).selectAndLoadFile = selectAndLoadFile;
    (window as any).drawTestPoints = drawTestPoints;
    (window as any).generateLineCode = generateLineCode;
    (window as any).copyLineCode = copyLineCode;
    (window as any).showLineCode = showLineCode;
    (window as any).toggleGrid = toggleGrid;
    (window as any).clearGrid = clearGrid;
    (window as any).redrawGrid = redrawGrid;
    (window as any).setupGrid = setupGrid;
    
    console.log('🔧 绘制函数已暴露到全局作用域：');
    console.log('  - drawLine(x1, y1, x2, y2, color, strokeWidth)');
    console.log('  - drawPath(pathData, color, strokeWidth)');
    console.log('  - drawArrowLine(x1, y1, x2, y2, color)');
    console.log('  - drawCurvedLine(x1, y1, x2, y2, color)');
    console.log('  - drawRect(x, y, width, height, color)');
    console.log('  - drawCircle(cx, cy, r, color)');
    console.log('  - getElementCenter(selector)');
    console.log('  - getElementRect(selector)');
    console.log('');
    console.log('🧹 清除函数：');
    console.log('  - clearLine(x1, y1, x2, y2, color, strokeWidth) // 清除特定线条');
    console.log('  - clearAllLines() // 清除所有线条');
    console.log('');
    console.log('🔄 恢复函数：');
    console.log('  - restoreGrid() // 恢复网格系统（推荐）');
    console.log('  - reinitialize() // 完全重新初始化（终极恢复）');
    console.log('');
    console.log('📚 历史记录管理：');
    console.log('  - restoreFromHistory() // 恢复所有历史连线');
    console.log('  - showHistory() // 显示历史记录');
    console.log('  - clearHistory() // 清除历史记录');
    console.log('');
    console.log('💾 保存和加载：');
    console.log('  - saveLinesToLocal(filename) // 保存连线到JSON文件');
    console.log('  - selectAndLoadFile() // 选择并加载JSON文件');
    console.log('  - generateLineCode() // 生成连线代码');
    console.log('  - copyLineCode() // 复制连线代码到剪贴板');
    console.log('  - showLineCode() // 在控制台显示连线代码');
    console.log('');
    console.log('🎯 测试工具：');
    console.log('  - drawTestPoints(gridSize, color) // 每隔指定间距绘制测试点');
    console.log('');
    console.log('📐 网格控制：');
    console.log('  - setupGrid(options) // 快速设置网格');
    console.log('  - toggleGrid(true/false) // 显示/隐藏网格');
    console.log('  - clearGrid() // 清除所有网格');
    console.log('  - redrawGrid() // 重新绘制网格');
    console.log('');
    console.log('🎨 常用颜色代码：');
    console.log('  - 蓝色: "#3b82f6" (胜者组)');
    console.log('  - 橙色: "#f59e0b" (败者组)');
    console.log('  - 红色: "#dc2626" (错误/警告)');
    console.log('  - 绿色: "#16a34a" (成功/特殊)');
    console.log('  - 紫色: "#9333ea" (调试)');
    console.log('  - 黄色: "#eab308" (高亮)');
    console.log('  - 青色: "#0891b2" (信息)');
    console.log('  - 粉色: "#db2777" (强调)');
    console.log('  - 灰色: "#6b7280" (次要)');
    console.log('  - 黑色: "#000000" (边框)');
    console.log('  - 白色: "#ffffff" (背景)');
    console.log('');
    console.log('💡 使用示例：');
    console.log('  // 绘制线条（自动保存到历史记录）');
    console.log('  drawLine(-167, -590, -167, -610, "#3b82f6", 2)');
    console.log('  // 清除特定线条');
    console.log('  clearLine(-167, -590, -167, -610, "#3b82f6", 2)');
    console.log('  // 清除所有线条');
    console.log('  clearAllLines()');
    console.log('  // 恢复网格系统');
    console.log('  restoreGrid()');
    console.log('  // 恢复所有历史连线（误删除后使用）');
    console.log('  restoreFromHistory()');
    console.log('  // 查看历史记录');
    console.log('  showHistory()');
    console.log('  // 保存连线到文件');
    console.log('  saveLinesToLocal("my-tournament")');
    console.log('  // 加载连线文件');
    console.log('  selectAndLoadFile()');
    console.log('  // 生成连线代码');
    console.log('  generateLineCode()');
    console.log('  // 复制连线代码到剪贴板');
    console.log('  copyLineCode()');
    console.log('  // 在控制台显示连线代码');
    console.log('  showLineCode()');
    console.log('  // 绘制200x200测试点');
    console.log('  drawTestPoints(200, "#ff0000")');
    console.log('  // 设置网格（只显示50px和100px网格）');
    console.log('  setupGrid({ show10px: false, show50px: true, show100px: true })');
    console.log('  // 设置网格（自定义颜色）');
    console.log('  setupGrid({ color10px: "#ff0000", color50px: "#00ff00", color100px: "#0000ff" })');
    console.log('  // 隐藏网格');
    console.log('  toggleGrid(false)');
    console.log('  // 显示网格');
    console.log('  toggleGrid(true)');
    console.log('  // 重新绘制网格');
    console.log('  redrawGrid()');
    console.log('  // 完全重新初始化');
    console.log('  reinitialize()');
    
    // 步骤5：将 SVG 添加到容器中
    console.log('步骤5：将 SVG 添加到容器');
    connectionLinesContainer.appendChild(svg);
    
    console.log('=== JavaScript SVG 动态绘制教程完成 ===');
    console.log('✅ 网格系统绘制完成！');
    console.log('📊 当前显示的元素:');
    console.log('  - 网格线 (line) - 10px, 50px, 100px 间距');
    console.log('  - 坐标轴 (line) - X轴(红色), Y轴(绿色)');
    console.log('  - 坐标标签 (text) - 显示坐标值');
    console.log('  - 参考点 (circle) - 示例坐标点');
    console.log('  - 负坐标测试点 (circle) - 验证负坐标显示');
    console.log('🎨 网格颜色:');
    console.log('  - 浅灰 (#e8e8e8) - 10px 超细网格');
    console.log('  - 中灰 (#d8d8d8) - 50px 细网格');
    console.log('  - 深灰 (#c8c8c8) - 100px 粗网格');
    console.log('  - 红色 (#ff0000) - X轴');
    console.log('  - 绿色 (#00ff00) - Y轴');
    console.log('⚠️  所有连接线已清除，仅保留网格系统');
    
    // 加载并绘制保存的连线
    async function loadAndDrawSavedLines() {
      try {
        // 动态导入连线数据
        const linesData = await import('../data/tournament-lines.json');
        
        console.log('📦 加载连线数据:', linesData.default);
        console.log(`✅ 成功加载 ${linesData.default.lines.length} 条连线`);
        
        // 绘制每条连线
        linesData.default.lines.forEach((record: any, index: number) => {
          try {
            switch (record.type) {
              case 'line':
                drawLine(record.params.x1, record.params.y1, record.params.x2, record.params.y2, record.params.color, record.params.strokeWidth);
                break;
              case 'path':
                drawPath(record.params.pathData, record.params.color, record.params.strokeWidth);
                break;
              case 'arrowLine':
                drawArrowLine(record.params.x1, record.params.y1, record.params.x2, record.params.y2, record.params.color);
                break;
              case 'curvedLine':
                drawCurvedLine(record.params.x1, record.params.y1, record.params.x2, record.params.y2, record.params.color);
                break;
              case 'rect':
                drawRect(record.params.x, record.params.y, record.params.width, record.params.height, record.params.color);
                break;
              case 'circle':
                drawCircle(record.params.cx, record.params.cy, record.params.r, record.params.color);
                break;
              default:
                console.warn(`⚠️ 未知连线类型: ${record.type}`);
            }
          } catch (error) {
            console.error(`❌ 绘制第${index + 1}条连线时出错:`, error);
          }
        });
        
        console.log('✅ 所有连线绘制完成！');
      } catch (error) {
        console.error('❌ 加载连线数据失败:', error);
      }
    }
    
    // 调用函数加载并绘制连线
    loadAndDrawSavedLines();
    
  }
};

// 组件挂载后
onMounted(async () => {
  // 等待DOM更新完成
  await nextTick();
  
  // 重置视图
  resetView();
  
  // 为wheel事件添加事件监听器以防止页面滚动
  bracketContainer.value?.addEventListener('wheel', (e) => {
    e.preventDefault();
  }, { passive: false });
  
  // 创建连接线
  createConnectionLines();
  
  // 窗口大小改变时重新创建连接线
  window.addEventListener('resize', createConnectionLines);
});

// 组件销毁前
onBeforeUnmount(() => {
  bracketContainer.value?.removeEventListener('wheel', (e) => {
    e.preventDefault();
  });
  window.removeEventListener('resize', createConnectionLines);
});
</script>

<style scoped>
.tournament-bracket-container {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 2000px; /* 确保有足够高度容纳菱形布局 */
  overflow: auto; /* 允许滚动查看完整内容 */
  border: 1px solid #eee;
  border-radius: 4px;
  background-color: #fff;
  box-sizing: border-box;
  /* 全局禁用文本选择和复制 */
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}





.tournament-bracket {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  cursor: grab;
  display: flex;
  align-items: center;
  justify-content: center;
  /* 禁用文本选择和复制 */
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.tournament-bracket:active {
  cursor: grabbing;
}

/* 调整胜者组各轮次的间距 */
.bracket-content {
  display: flex;
  flex-direction: column;
  padding: 30px; /* 统一内边距 */
  transition: transform 0.1s ease;
  position: relative;
  min-width: 100%;
  min-height: 2000px; /* 确保有足够高度 */
}

.bracket-title {
  text-align: center;
  margin: 0 0 20px 0;
  padding: 8px 20px;
  background: linear-gradient(135deg, #1890ff, #096dd9);
  color: white;
  border-radius: 20px;
  display: inline-block;
  font-size: 16px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 败者组标题样式 */
.losers-bracket-title {
  position: absolute;
  bottom: -800px; /* 向上移动600px，从-60px到-660px */
  right: 530px; /* 移动到right: 200px */
  z-index: 10;
}

.bracket-title-right {
  background: linear-gradient(135deg, #ff6b6b, #e55353);
  color: white;
  border-radius: 20px;
  padding: 8px 20px;
  font-size: 16px;
  font-weight: 600;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  white-space: nowrap;
}

/* 整合胜者组和败者组的样式 */
.tournament-combined-tree {
  position: relative;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center; /* 居中对齐，形成菱形 */
  overflow: visible;
  min-height: 2000px; /* 确保有足够的空间容纳胜者组和败者组 */
}

/* 胜者组样式 */
.winners-bracket {
  /* 不使用transform，保持原始大小 */
  position: relative;
  margin-bottom: 0; /* 移除边距 */
  padding-bottom: 40px; /* 适当的底部padding，对应battle-tree ul的padding-top: 20px */
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.battle-tree {
  width: 100%;
  overflow: visible;
  display: flex;
  justify-content: center;
  /* 禁用文本选择和复制 */
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.battle-tree > ul {
  display: inline-block;
  padding: 20px;
  margin: 0;
}

.battle-tree ul {
  padding-top: 20px;
  position: relative;
  transition: all 0.5s;
  list-style-type: none;
  padding-left: 0;
}

/* 修改胜者组样式，减小间距 */
.battle-tree li {
  display: inline-block;
  vertical-align: top;
  text-align: center;
  list-style-type: none;
  position: relative;
  padding: 20px 3px 0 3px; /* 减小左右内边距 */
}

/* 第一轮选手竖向显示样式 */
.vertical-text {
  writing-mode: vertical-lr;
  text-orientation: mixed;
  transform: rotate(0deg);
  width: 30px !important; /* 减小宽度 */
  height: 80px !important; /* 增加高度 */
  font-size: 14px !important; /* 增加2个字号 */
  padding: 5px 2px !important; /* 减小内边距 */
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 败者组样式已删除 */

/* 调整各轮次间距 */
.battle-tree ul ul {
  display: flex;
  flex-wrap: nowrap;
  justify-content: center;
  width: 100%;
  gap: 5px; /* 减小子元素之间的间距 */
}

/* 进一步优化胜者组样式 */
.winners-bracket {
  margin-bottom: 30px;
  transform: scale(0.95); /* 整体缩小一点 */
  transform-origin: left top;
}

/* 禁用所有连线样式 */
.battle-tree li::before,
.battle-tree li::after {
  display: none !important;
}

.battle-tree ul ul::before {
  display: none !important;
}

/* 禁用败者组内部所有连线 */
.losers-bracket-root li::before,
.losers-bracket-root li::after {
  display: none !important;
}

.losers-bracket-root ul ul::before {
  display: none !important;
}

.battle-tree .member {
  border: 1px solid #3b82f6; /* 统一蓝色边框 */
  padding: 5px; /* 保持原有内边距，不影响布局 */
  width: 80px; /* 保持原有宽度 */
  height: 40px; /* 保持原有高度 */
  box-sizing: border-box; /* 确保padding和border包含在width/height内 */
  text-decoration: none;
  color: #1e40af; /* 统一深蓝色文字 */
  font-family: Arial, sans-serif;
  font-size: 14px; /* 增加2个字号 */
  font-weight: 600; /* 统一字体粗细 */
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px; /* 统一圆角 */
  transition: all 0.3s ease; /* 统一过渡效果 */
  background-color: #eff6ff; /* 统一浅蓝色背景 */
  position: relative; /* 保持原有相对定位 */
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1); /* 统一阴影效果 */
  /* 禁用文本选择和复制，但保持点击功能 */
  user-select: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.battle-tree .member:hover {
  background: #dbeafe; /* 悬停时更深的蓝色背景 */
  color: #1e3a8a; /* 悬停时更深的蓝色文字 */
  border: 2px solid #1d4ed8; /* 悬停时更深的蓝色边框 */
  box-shadow: 0 4px 8px rgba(59, 130, 246, 0.2); /* 悬停时更明显的阴影 */
  transform: translateY(-1px); /* 悬停时轻微上移效果 */
  cursor: pointer; /* 添加手型光标 */
}

/* 选手框点击样式 */
.battle-tree .member[data-player-id] {
  cursor: pointer;
  transition: all 0.2s ease;
}

.battle-tree .member[data-player-id]:active {
  transform: scale(0.95);
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.3);
}

.battle-tree .champion {
  background-color: #f0f9eb; /* 保持绿色背景 */
  border: 1px solid #16a34a; /* 统一边框样式，绿色 */
  color: #15803d; /* 保持绿色文字 */
  font-weight: bold;
  box-shadow: 0 4px 8px rgba(22, 163, 74, 0.2); /* 绿色阴影 */
  width: 90px; /* 增宽10px，从80px增加到90px */
}

/* 调整第一轮比赛的垂直间距 */
.battle-tree ul ul:first-of-type {
  gap: 2px; /* 第一轮比赛的间距更小 */
}



/* 响应式调整 */
@media (max-width: 768px) {
  .bracket-content {
    padding: 15px 15px 15px 70px;
  }
  
  .battle-tree .member {
    width: 50px;
    height: 25px;
    font-size: 9px;
  }
  
  .vertical-text {
    width: 20px !important;
    height: 60px !important;
    font-size: 9px !important;
  }
  
  .bracket-title-left {
    left: -50px;
    padding: 5px 10px;
    font-size: 12px;
  }
  
  .losers-players-list {
    gap: 1px;
  }
  
  .loser-player {
    width: 20px !important;
    height: 60px !important;
  }
}

/* 败者组根节点 - 使用绝对定位形成菱形布局 */
.losers-bracket-root {
  position: absolute !important;
  top: 100% !important; /* 定位在父容器底部 */
  left: 50% !important;
  transform: translateX(-50%) scaleY(-1) !important; /* 水平居中并垂直翻转 */
  transform-origin: center top !important;
  margin-top: 329px !important; /* 从309px增加到329px，向下移动20px */
  margin-left: -10px !important; /* 向右移动：-54 + 200 = 146 */
  width: auto !important;
  padding: 0 !important;
}

/* 败者组内部元素翻转回正常方向 */
.losers-bracket-root .member {
  transform: scaleY(-1) !important;
}

/* 隐藏败者组根节点与胜者组冠军之间的连线 */
.losers-bracket-root::before,
.losers-bracket-root::after {
  display: none !important;
}

/* 败者组现在在同一个树结构中，内部连线由CSS自动处理 */
/* 败者组所有选手框与胜者组完全一致 - 完全继承.battle-tree .member */

/* 第一轮标签样式 */
.first-round-label {
  position: absolute;
  left: 0; /* 定位在左侧 */
  bottom: 0; /* 定位在胜者组底部（第一轮32名选手的位置） */
  transform: translateX(-100%) translateX(-310px) translateY(50%) translateY(-205px); /* 向左移动自身宽度+310px，向上移动205px，垂直居中对齐第一轮 */
  background-color: #f0f9ff;
  border: 1px solid #3b82f6;
  border-radius: 6px;
  padding: 10px 16px; /* 增加padding */
  font-size: 16px; /* 增大字体 */
  font-weight: 600;
  color: #1e40af;
  text-align: center;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 10;
}

/* 第一轮标签样式 */
.second-round-label {
  position: absolute;
  left: 0; /* 定位在左侧 */
  bottom: 0; /* 定位在胜者组底部 */
  transform: translateX(-100%) translateX(-310px) translateY(50%) translateY(-205px); /* 向下移动80px，从-285px改为-205px */
  background-color: #f0f9ff;
  border: 1px solid #3b82f6;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #1e40af;
  text-align: center;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 10;
}

/* 第二轮标签样式 (1/4决赛, 4名选手) */
.third-round-label {
  position: absolute;
  left: 0;
  bottom: 0;
  transform: translateX(-100%) translateX(-310px) translateY(50%) translateY(-285px); /* 向下移动80px，从-365px改为-285px */
  background-color: #f0f9ff;
  border: 1px solid #3b82f6;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #1e40af;
  text-align: center;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 10;
}

/* 第三轮标签样式 (1/4决赛, 4名选手) */
.fourth-round-label {
  position: absolute;
  left: 0;
  bottom: 0;
  transform: translateX(-100%) translateX(-310px) translateY(50%) translateY(-365px); /* 向下移动80px，从-445px改为-365px */
  background-color: #f0f9ff;
  border: 1px solid #3b82f6;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #1e40af;
  text-align: center;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 10;
}

/* 第四轮标签样式 (1/2决赛, 2名选手) */
.fifth-round-label {
  position: absolute;
  left: 0;
  bottom: 0;
  transform: translateX(-100%) translateX(-310px) translateY(50%) translateY(-445px); /* 向下移动40px，从-485px改为-445px */
  background-color: #f0f9ff;
  border: 1px solid #3b82f6;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #1e40af;
  text-align: center;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 10;
}

/* 胜者组败者框样式（绝对定位叠加层） - 胜者10 */
.loser-from-winner.winner-overlay {
  position: absolute;
  left: calc(80px + 10px + 50px); /* 败者1框宽度80px + 原间距10px + 向右移动50px */
  top: 20px; /* -20px再向下移动40px = 20px */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}

/* 第三轮右侧的胜者框样式 - 胜者9 */
.loser-from-winner.round3-winner-overlay {
  position: absolute;
  left: calc(80px + 10px + 190px); /* 败者1框宽度80px + 间距10px + 向右移动190px */
  top: 20px; /* 向下移动20px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第三轮右侧40px的新选手框样式 - 胜者24 */
.loser-from-winner.round3-winner-overlay-right-2 {
  position: absolute;
  left: calc(80px + 10px + 190px + 40px + 320px + 40px + 10px); /* 在胜者13右侧40px，向右移动320px + 40px + 10px */
  top: calc(20px + 80px - 160px); /* 与胜者13同一高度，向下移动80px，向上移动160px */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}

.loser-from-winner.round3-winner-overlay-right-4 {
  position: absolute;
  left: calc(80px + 10px + 190px + 40px); /* 在胜者7右侧40px */
  top: calc(20px + 80px - 160px); /* 与胜者7同一高度，向下移动80px，向上移动160px */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}

/* 第四轮右侧的胜者框样式 */
.loser-from-winner.round4-winner-overlay {
  position: absolute;
  left: calc(80px + 10px + 100.5px + 2px); /* 败者框宽度80px + 间距10px + 向右移动100.5px + 2px */
  top: calc(20px - 40px); /* 向上移动40px = -20px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第四轮选手框的相对定位 */
.loser-round-4-item-1,
.loser-round-4-item-2 {
  position: relative;
}

/* 第四轮败者1右侧的第二个胜者框样式（胜者8） */
.loser-from-winner.round4-winner-overlay-3 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px - 350px + 110px - 20px + 5px); /* 向右移动5px */
  top: calc(60px - 40px - 40px); /* 向上移动40px + 40px = -20px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第四轮右侧40px的新选手框样式 - 胜者22 */
.loser-from-winner.round4-winner-overlay-right-1 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px - 350px + 110px - 20px + 5px + 40px - 240px - 40px); /* 在胜者8右侧40px，向左移动240px + 40px */
  top: calc(60px - 40px - 40px); /* 与胜者8同一高度 */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}

.loser-from-winner.round4-winner-overlay-right-2 {
  position: absolute;
  left: calc(80px + 10px + 100.5px + 40px - 240px - 40px); /* 在胜者5右侧40px，向左移动240px + 40px */
  top: calc(20px - 40px); /* 与胜者5同一高度 */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}

/* 第五轮（决赛）的选手框相对定位 */
.loser-round-5-item {
  position: relative;
}

/* 第五轮额外的胜者框2样式（胜者6） */
.loser-from-winner.round5-winner-overlay-2 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px + 50px - 120px + 120px - 2px); /* 向左移动2px */
  top: calc(60px - 20px - 40px + 20px); /* 向上移动20px + 40px - 20px = -20px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}


/* 第五轮额外的胜者框5样式（胜者2） */
.loser-from-winner.round5-winner-overlay-5 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px - 120px - 10px); /* 向左移动10px + 60px + 120px + 10px = 200px */
  top: calc(120px - 80px - 80px - 40px + 20px); /* 向上移动80px + 80px + 40px - 20px = -100px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮额外的胜者框6样式（胜者16） */
.loser-from-winner.round5-winner-overlay-6 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px + 180px + 100px - 340px - 10px - 60px - 120px - 10px); /* 向左移动10px + 60px + 120px + 10px = 200px */
  top: calc(80px - 40px - 80px - 40px + 20px); /* 向上移动40px + 80px + 40px - 20px = -60px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮胜者2右侧的新选手框样式（胜者3） */
.loser-from-winner.round5-winner-overlay-7 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px + 40px + 80px + 120px + 5px); /* 胜者2位置 + 40px + 80px + 120px + 5px = 245px */
  top: calc(120px - 80px - 80px - 40px + 20px); /* 与胜者2相同的垂直位置 + 20px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮胜者16右侧的新选手框样式（胜者14） */
.loser-from-winner.round5-winner-overlay-8 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px + 180px + 100px - 340px - 10px - 60px + 40px + 80px + 120px); /* 胜者16位置 + 40px + 80px + 120px = 240px */
  top: calc(80px - 40px - 80px - 40px + 20px); /* 与胜者16相同的垂直位置 + 20px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮胜者2和胜者3下方的新选手框样式（胜者17） */
.loser-from-winner.round5-winner-overlay-9 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px + 40px + 20px); /* 胜者2和胜者3的中间位置 + 20px */
  top: calc(120px - 80px - 80px - 40px + 40px - 80px - 40px + 20px); /* 胜者2下方40px - 80px - 40px + 20px = -60px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮胜者16和胜者14下方的新选手框样式（胜者18） */
.loser-from-winner.round5-winner-overlay-10 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px + 180px + 100px - 340px - 10px - 60px + 40px + 20px); /* 胜者16和胜者14的中间位置 + 20px */
  top: calc(80px - 40px - 80px - 40px + 40px - 80px - 40px + 20px); /* 胜者16下方40px - 80px - 40px + 20px = -60px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮胜者17右侧40px的新选手框样式（胜者26） */
.loser-from-winner.round5-winner-overlay-14 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px + 40px + 20px + 40px - 80px + 160px); /* 胜者17位置 + 40px - 80px = -40px */
  top: calc(120px - 80px - 80px - 40px + 40px - 80px - 40px + 20px); /* 与胜者17同一高度 */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}

/* 第五轮胜者18右侧40px的新选手框样式（胜者27） */
.loser-from-winner.round5-winner-overlay-15 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px + 180px + 100px - 340px - 10px - 60px + 40px + 20px + 40px - 80px + 160px); /* 胜者18位置 + 40px - 80px = -40px */
  top: calc(80px - 40px - 80px - 40px + 40px - 80px - 40px + 20px); /* 与胜者18同一高度 */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}

/* 第五轮胜者17和胜者18中间靠上的新选手框样式（胜者19） */
.loser-from-winner.round5-winner-overlay-11 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px + 40px + 20px + 80px + 240px + 80px - 40px - 300px); /* 胜者17位置 + 80px + 240px + 80px - 40px - 300px = 60px */
  top: calc(120px - 80px - 80px - 40px + 40px - 80px - 40px - 240px + 160px + 20px); /* 胜者17位置 - 240px + 160px + 20px = -60px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮胜者19旁边的新选手框样式（胜者20） */
.loser-from-winner.round5-winner-overlay-12 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px + 40px + 20px + 80px + 240px + 80px + 80px + 40px - 40px + 300px + 26px); /* 胜者19位置 + 80px + 40px - 40px + 300px = 380px */
  top: calc(120px - 80px - 80px - 40px + 40px - 80px - 40px - 240px + 160px + 20px); /* 与胜者19相同的垂直位置 + 20px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮胜者20上方的新选手框样式（半决赛3） */
.loser-from-winner.round5-winner-overlay-13 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px + 40px + 20px + 80px + 240px + 80px + 80px + 40px - 60px - 40px - 150px); /* 胜者20位置 - 60px - 40px - 150px = -250px */
  top: calc(120px - 80px - 80px - 40px + 40px - 80px - 40px - 240px + 160px - 40px - 40px + 20px); /* 胜者20位置 - 40px - 40px + 20px = -60px */
  background-color: #eff6ff !important;
  border: 1px solid #3b82f6 !important;
  color: #1e40af !important;
  z-index: 5;
}

/* 第五轮胜者21左侧40px的新选手框样式（胜者28） */
.loser-from-winner.round5-winner-overlay-16 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px + 40px + 20px + 80px + 240px + 80px + 80px + 40px - 60px - 40px - 150px + 160px); /* 胜者21位置 - 40px */
  top: calc(120px - 80px - 80px - 40px + 40px - 80px - 40px - 240px + 160px - 40px - 40px + 20px); /* 与胜者21同一高度 */
  background-color: #fff7ed !important;
  border: 1px solid #f59e0b !important;
  color: #c2410c !important;
  z-index: 5;
}

/* 第五轮胜者21上方40px的新选手框样式（败者组冠军） */
.loser-from-winner.round5-winner-overlay-17 {
  position: absolute;
  left: calc(80px + 10px + 100.5px - 540px + 160px + 5px + 1000px + 450px - 450px - 60px - 60px - 100px - 140px - 10px - 60px + 40px + 20px + 80px + 240px + 80px + 80px + 40px - 60px - 40px - 70px); /* 胜者21位置 */
  top: calc(120px - 80px - 80px - 40px + 40px - 80px - 40px - 240px + 160px - 40px - 40px + 20px - 80px); /* 胜者21位置 - 40px */
  background-color: #f0f9eb !important;
  border: 1px solid #16a34a !important;
  color: #15803d !important;
  width: 90px !important; /* 增宽10px，从80px增加到90px */
  z-index: 5;
}

/* 为包含胜者框的li设置相对定位作为参考点 */
.loser-round-2-item-1,
.loser-round-2-item-2,
.loser-round-2-item-3,
.loser-round-2-item-4,
.loser-round-2-item-5,
.loser-round-2-item-6,
.loser-round-2-item-7,
.loser-round-2-item-8 {
  position: relative;
}

/* 第三轮的败者框需要水平居中定位 */
.loser-round-3-item-1,
.loser-round-3-item-2,
.loser-round-3-item-3,
.loser-round-3-item-4 {
  position: relative;
}

.loser-round-3-box {
  position: relative;
  left: -45px; /* 向左移动，居中于第二轮败者框和胜者框之间 */
}

/* 败者组轮次标签基础样式 */
.loser-round-label {
  position: absolute;
  left: 0;
  transform: translateX(-100%) translateX(-100px) scaleY(-1); /* 向左移动并翻转回正常方向 */
  background-color: #f5f4f3; /* 橙色系背景 */
  border: 1px solid hsl(46, 80%, 45%);
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 16px;
  font-weight: 600;
  color: #c2410c;
  text-align: center;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  z-index: 10;
}

/* 败者组各轮次位置 - 因为败者组被scaleY(-1)翻转，所以使用top定位 */
.loser-round-1 { top: 275px; } /* 败者第一轮（16个败者框）- 从255px增加到275px，向下移动20px */
.loser-round-2 { top: 195px; } /* 败者第二轮（8名选手）- 从175px增加到195px，向下移动20px */
.loser-round-3 { top: 115px; } /* 败者第三轮（4名选手）- 从95px增加到115px，向下移动20px */
.loser-round-4 { top: 35px; } /* 败者第四轮（2名选手）- 从15px增加到35px，向下移动20px */
.loser-round-5 { top: -45px; } /* 败者第五轮 - 从-65px增加到-45px，向下移动20px */
.loser-round-6 { top: -125px; } /* 败者第六轮 - 从-145px增加到-125px，向下移动20px */
.loser-round-7 { top: -205px; } /* 败者第七轮 - 从-225px增加到-205px，向下移动20px */
.loser-round-8 { top: -285px; } /* 败者第八轮 - 从-305px增加到-285px，向下移动20px */

/* 统一所有选手框样式 - 覆盖特殊样式 */
.loser-from-winner,
.loser-match,
.loser-round-3-box {
  background-color: #eff6ff; /* 统一浅蓝色背景 */
  border: 1px solid #3b82f6; /* 统一蓝色边框 */
  color: #1e40af; /* 统一深蓝色文字 */
  font-weight: 600; /* 统一字体粗细 */
  box-shadow: 0 2px 4px rgba(59, 130, 246, 0.1); /* 统一阴影效果 */
}

/* 额外选手框样式 */
.extra-player {
  width: 60px !important;
  height: 120px !important;
  font-size: 16px !important; /* 从14px增大到16px，再增大2个字号 */
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  position: absolute !important;
  right: -220px !important; /* 定位在选手32右侧，向右移动80px */
  top: 0 !important;
  z-index: 10 !important;
  background-color: #f0f9eb !important; /* 绿色背景 */
  border: 1px solid #16a34a !important; /* 绿色边框 */
  color: #15803d !important; /* 绿色文字 */
}

/* 响应式样式 */
@media (max-width: 1200px) {
  /* 小屏幕下调整选手框大小 - 败者组自动继承 */
  .battle-tree .member {
    width: 60px !important;
    height: 30px !important;
    font-size: 10px !important;
  }
}

@media (max-width: 992px) {
  /* 更小屏幕下进一步调整 - 败者组自动继承 */
  .battle-tree .member {
    width: 50px !important;
    height: 25px !important;
    font-size: 9px !important;
  }
}



/* 连接线容器 */
.connection-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
  overflow: visible;
}

/* SVG连线样式 - 使其看起来像CSS边框 */
.connection-lines svg line,
.connection-lines svg path {
  stroke: #ccc;
  stroke-width: 1;
  fill: none;
  shape-rendering: crispEdges; /* 清晰的边缘 */
  vector-effect: non-scaling-stroke; /* 确保线条宽度不受缩放影响 */
}



/* 败者组响应式调整已移至上方统一管理 */
</style>