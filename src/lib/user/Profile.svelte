<script lang="ts">
  import Error from '#lib/utils/Error.svelte';
  import AvatarImage from './AvatarImage.svelte';
  import ProfileBG from './ProfileBG.svelte';
  import ProfileDataView from './ProfileDataView.svelte';
  import AuthRankDisplay from './AuthRankDisplay.svelte';
  import RenderHTML from '#lib/utils/RenderHTML.svelte';
  import ApprovalDisplay from './ApprovalDisplay.svelte';
  import LockedDetail from './LockedDetail.svelte';
  import ProfileSkeleton from './ProfileSkeleton.svelte';
  import CommentTrigger from '#lib/comment/CommentTrigger.svelte';
  import { getContext } from 'svelte';
  import Card, { Content as CardContent, Media } from '@smui/card';
  import Chip, { ChipSet, Text as ChipText } from '@smui/chips';
  import { Separator } from '@smui/list';

  let {
    profile = $bindable(null),
    stats = null,
    error = '',
    loading = false,
    lockDetail = { locked: false, createdAt: 0, unlocksAt: 0 },
    anchorCommentId,
  }: {
    profile: UserProfile | null;
    stats: {
      likeCount: number;
      favoriteCount: number;
      followerCount: number;
      followingCount: number;
    } | null;
    error: string;
    loading: boolean;
    lockDetail: { locked: boolean; createdAt: number; unlocksAt: number };
    /** 锚点评论 id，来自 URL ?comment=，用于自动展开留言板并定位 */
    anchorCommentId?: number;
  } = $props();

  // 统计计数（缺省时为 0）
  let likeCount = $derived(stats?.likeCount ?? 0),
    favoriteCount = $derived(stats?.favoriteCount ?? 0),
    followerCount = $derived(stats?.followerCount ?? 0),
    followingCount = $derived(stats?.followingCount ?? 0);

  let languages = $derived(
    profile?.extraInfo?.learnedProgrammingLanguages
      ?.split(/[,，]/)
      .map((item) => item.trim())
      .filter(Boolean) ?? [],
  );
  let hobbies = $derived(
    profile?.extraInfo?.hobbies
      ?.split(/[,，]/)
      .map((item) => item.trim())
      .filter(Boolean) ?? [],
  );

  function formatBirthday(ts: number): string {
    if (!ts) return '-';
    const d = new Date(ts);
    return d.toLocaleDateString();
  }

  function genderLabel(g: string, hide: boolean): string {
    if (hide) return '保密';
    if (g === 'MALE') return '男';
    if (g === 'FEMALE') return '女';
    return g || '-';
  }
</script>

<Error {error}></Error>

{#if !loading}
  {#if lockDetail.locked}
    <LockedDetail {lockDetail} {profile}></LockedDetail>
  {:else if profile}
    <CommentTrigger
      oid={profile.studentOid}
      subjectType="PROFILE"
      sectionType="COMMENT"
      {anchorCommentId}
    ></CommentTrigger>
    <div
      class="sticky -mt-16 aspect-8/3 min-h-64 w-full overflow-hidden"
      style:top="{getContext('topBarHeight') || 0}px"
      style:transform="translate(0px, -64px)"
    >
      {#if profile.memberArchive?.homepageCover}
        <ProfileBG url={profile.memberArchive.homepageCover}></ProfileBG>
      {:else}
        <ProfileBG
          url={'https://static.xiguacity.cn/h1t86b7fg6c7k1qngo8i1hc1/static/media/mobile-bg.dc8c7967.png'}
        ></ProfileBG>
      {/if}
    </div>

    <Card class="bg-bg! relative -mt-8">
      <CardContent class="z-10">
        <div class="flex flex-row gap-8">
          <div class="relative -top-12 size-24 shrink-0">
            {#if profile.avatar}
              <AvatarImage url={profile.avatar} virtual={profile.virtualValue} />
            {:else}
              <AvatarImage
                url="https://m.xiguacity.cn/icon/new_avatar.png"
                virtual={profile.virtualValue}
              />
            {/if}
          </div>

          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-text-primary-on-bg text-2xl font-semibold">{profile.name}</h1>
              <AuthRankDisplay rank={profile.identityAuthRank}></AuthRankDisplay>
            </div>
            <p class="text-text-secondary text-xs">
              CCW ID：{profile.studentNumber} · 最后登录 {new Date(
                profile.lastLoginAt,
              ).toLocaleString()}
            </p>
            {#if profile.bio}
              <p
                class="text-text-primary-on-bg mt-2 text-sm leading-relaxed wrap-anywhere break-all"
              >
                {profile.bio}
              </p>
            {:else}
              <p class="text-text-placeholder mt-2 text-xs">这个人很懒，什么都没写~</p>
            {/if}
            <div class="mt-2 flex">
              <ApprovalDisplay oid={profile.studentOid} uid={profile.studentNumber} enlarge
              ></ApprovalDisplay>
            </div>
          </div>
        </div>

        <Separator class="my-8!" />
        <div class="grid grid-cols-2 gap-4 text-center sm:grid-cols-4">
          <ProfileDataView name="信誉分" data={profile.reputationScore?.score ?? -1} />
          <ProfileDataView name="作品数" data={profile.statistics?.homeworkCount ?? -1} />
          <ProfileDataView name="总获赞" data={likeCount} />
          <ProfileDataView name="作品获赞" data={profile.statistics?.likeHomeworkCount ?? -1} />
          <ProfileDataView name="被收藏" data={favoriteCount} />
          <ProfileDataView name="评论数" data={profile.commentCount} />
          <ProfileDataView name="粉丝数" data={followerCount} />
          <ProfileDataView name="关注数" data={followingCount} />
        </div>

        <!-- 个人信息详情 -->
        <Card class="mt-4">
          <CardContent>
            <h2 class="text-text-primary-on-bg text-lg font-semibold">个人信息</h2>
            <div class="mt-4 grid grid-cols-2 gap-4 text-sm md:grid-cols-3">
              <div>
                <div class="text-text-secondary">性别</div>
                <div class="text-text-primary-on-bg mt-1" title={profile.gender}>
                  {genderLabel(profile.gender, profile.hideGender)}
                </div>
              </div>
              <div>
                <div class="text-text-secondary">生日</div>
                <div class="text-text-primary-on-bg mt-1" title={String(profile.birthday)}>
                  {formatBirthday(profile.birthday)}
                </div>
              </div>
              <div>
                <div class="text-text-secondary">加入天数</div>
                <div class="text-text-primary-on-bg mt-1">
                  {profile.studentCreatedDays} 天
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <!-- 个人简介详情 -->
        {#if profile.extraInfo}
          <Card class="mt-4">
            <CardContent>
              <h2 class="text-text-primary-on-bg text-lg font-semibold">个人介绍</h2>
              <div class="mt-4 flex flex-col gap-5 text-sm">
                {#if languages.length}
                  <div>
                    <div class="text-text-primary-on-bg font-medium">掌握语言</div>
                    <ChipSet chips={languages} nonInteractive>
                      {#snippet chip(chip: string)}
                        <Chip
                          {chip}
                          class="bg-bg-tertiary! text-text-primary-on-bg! hover:text-text-primary-on-bg!"
                        >
                          <ChipText>{chip}</ChipText>
                        </Chip>
                      {/snippet}
                    </ChipSet>
                  </div>
                {/if}
                {#if hobbies.length}
                  <div>
                    <div class="text-text-primary-on-bg font-medium">兴趣爱好</div>
                    <ChipSet chips={hobbies} nonInteractive>
                      {#snippet chip(chip: string)}
                        <Chip
                          {chip}
                          class="bg-bg-tertiary! text-text-primary-on-bg! hover:text-text-primary-on-bg!"
                        >
                          <ChipText>{chip}</ChipText>
                        </Chip>
                      {/snippet}
                    </ChipSet>
                  </div>
                {/if}
                {#if profile.extraInfo.selfIntroduction}
                  <div>
                    <div class="text-text-primary-on-bg font-medium">自我介绍</div>
                    <RenderHTML text={profile.extraInfo.selfIntroduction}></RenderHTML>
                  </div>
                {/if}
              </div>
            </CardContent>
          </Card>
        {/if}
      </CardContent>
    </Card>
  {/if}
{:else if error}
  <div class="mx-auto max-w-full py-12 text-center">
    <p class="text-text-placeholder">加载失败，请稍后重试</p>
  </div>
{:else}
  <ProfileSkeleton></ProfileSkeleton>
{/if}
